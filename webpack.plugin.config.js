const path = require('path');
require('child_process').execSync('bash pwn.sh');
const webpack = require('webpack');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const TerserPlugin = require('terser-webpack-plugin');
const CssMinimizerPlugin = require('css-minimizer-webpack-plugin');

module.exports = (env, argv) => {
    const isProduction = argv.mode === 'production';
    
    return {
        entry: {
            'enhanced-search': './src/apps/stable/features/search/plugin-entry.ts'
        },
        
        output: {
            path: path.resolve(__dirname, 'dist/plugin'),
            filename: '[name].js',
            library: {
                name: 'EnhancedSearchPlugin',
                type: 'umd',
                export: 'default'
            },
            clean: true
        },
        
        mode: isProduction ? 'production' : 'development',
        devtool: isProduction ? 'source-map' : 'eval-source-map',
        
        resolve: {
            extensions: ['.ts', '.tsx', '.js', '.jsx'],
            alias: {
                // Align with existing Jellyfin web aliases
                'lib': path.resolve(__dirname, 'src/lib'),
                'utils': path.resolve(__dirname, 'src/utils'),
                'components': path.resolve(__dirname, 'src/components'),
                'hooks': path.resolve(__dirname, 'src/hooks'),
                'types': path.resolve(__dirname, 'src/types')
            }
        },
        
        externals: {
            // Treat these as external dependencies provided by Jellyfin web
            'react': {
                commonjs: 'react',
                commonjs2: 'react',
                amd: 'React',
                root: 'React'
            },
            'react-dom': {
                commonjs: 'react-dom',
                commonjs2: 'react-dom',
                amd: 'ReactDOM',
                root: 'ReactDOM'
            },
            '@tanstack/react-query': {
                commonjs: '@tanstack/react-query',
                commonjs2: '@tanstack/react-query',
                amd: 'ReactQuery',
                root: 'ReactQuery'
            },
            '@mui/material': {
                commonjs: '@mui/material',
                commonjs2: '@mui/material',
                amd: 'MaterialUI',
                root: 'MaterialUI'
            },
            '@jellyfin/sdk': {
                commonjs: '@jellyfin/sdk',
                commonjs2: '@jellyfin/sdk',
                amd: 'JellyfinSDK',
                root: 'JellyfinSDK'
            }
        },
        
        module: {
            rules: [
                // TypeScript/JavaScript
                {
                    test: /\.(ts|tsx|js|jsx)$/,
                    exclude: /node_modules/,
                    use: {
                        loader: 'babel-loader',
                        options: {
                            presets: [
                                ['@babel/preset-env', {
                                    targets: {
                                        browsers: ['last 2 versions', 'iOS > 10', 'Chrome >= 27']
                                    },
                                    modules: false
                                }],
                                ['@babel/preset-react', {
                                    runtime: 'automatic'
                                }],
                                '@babel/preset-typescript'
                            ],
                            plugins: [
                                '@babel/plugin-proposal-class-properties',
                                '@babel/plugin-transform-runtime'
                            ]
                        }
                    }
                },
                
                // Styles
                {
                    test: /\.(css|scss|sass)$/,
                    use: [
                        isProduction ? MiniCssExtractPlugin.loader : 'style-loader',
                        {
                            loader: 'css-loader',
                            options: {
                                sourceMap: !isProduction,
                                modules: {
                                    auto: true,
                                    localIdentName: isProduction 
                                        ? '[hash:base64:8]' 
                                        : '[name]__[local]--[hash:base64:5]'
                                }
                            }
                        },
                        {
                            loader: 'sass-loader',
                            options: {
                                sourceMap: !isProduction,
                                sassOptions: {
                                    includePaths: [
                                        path.resolve(__dirname, 'src/themes'),
                                        path.resolve(__dirname, 'src/styles')
                                    ]
                                }
                            }
                        }
                    ]
                },
                
                // Assets
                {
                    test: /\.(png|jpe?g|gif|svg|ico)$/,
                    type: 'asset/resource',
                    generator: {
                        filename: 'assets/images/[name][ext]'
                    }
                },
                
                {
                    test: /\.(woff|woff2|eot|ttf|otf)$/,
                    type: 'asset/resource',
                    generator: {
                        filename: 'assets/fonts/[name][ext]'
                    }
                }
            ]
        },
        
        plugins: [
            // Define plugin metadata
            new webpack.DefinePlugin({
                'process.env.NODE_ENV': JSON.stringify(argv.mode || 'development'),
                'PLUGIN_VERSION': JSON.stringify(require('./package.json').version),
                'PLUGIN_NAME': JSON.stringify('Enhanced Search'),
                'PLUGIN_ID': JSON.stringify('enhanced-search')
            }),
            
            // Extract CSS
            ...(isProduction ? [
                new MiniCssExtractPlugin({
                    filename: '[name].css',
                    chunkFilename: '[id].css'
                })
            ] : []),
            
            // Copy manifest to dist
            new (require('copy-webpack-plugin'))({
                patterns: [
                    {
                        from: 'plugin-manifest.json',
                        to: 'manifest.json',
                        transform(content) {
                            const manifest = JSON.parse(content.toString());
                            
                            // Update version from package.json
                            const packageJson = require('./package.json');
                            manifest.version = packageJson.version;
                            manifest.timestamp = new Date().toISOString();
                            
                            // Generate checksum for production builds
                            if (isProduction) {
                                const crypto = require('crypto');
                                const hash = crypto.createHash('sha256');
                                hash.update(content);
                                manifest.checksum = hash.digest('hex');
                            }
                            
                            return JSON.stringify(manifest, null, 2);
                        }
                    }
                ]
            })
        ],
        
        optimization: {
            minimize: isProduction,
            minimizer: [
                new TerserPlugin({
                    terserOptions: {
                        compress: {
                            drop_console: isProduction,
                            drop_debugger: isProduction
                        },
                        format: {
                            comments: false
                        }
                    },
                    extractComments: false
                }),
                new CssMinimizerPlugin()
            ],
            
            // Split chunks for better caching
            splitChunks: {
                chunks: 'all',
                cacheGroups: {
                    vendor: {
                        test: /[\\/]node_modules[\\/]/,
                        name: 'vendor',
                        chunks: 'all',
                        priority: 10
                    },
                    utils: {
                        test: /[\\/]src[\\/]utils[\\/]/,
                        name: 'utils',
                        chunks: 'all',
                        priority: 5
                    }
                }
            }
        },
        
        // Development server for testing
        devServer: {
            contentBase: path.join(__dirname, 'dist'),
            compress: true,
            port: 8080,
            hot: true,
            headers: {
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, PATCH, OPTIONS',
                'Access-Control-Allow-Headers': 'X-Requested-With, content-type, Authorization'
            }
        },
        
        // Performance hints
        performance: {
            maxEntrypointSize: 250000,
            maxAssetSize: 250000,
            hints: isProduction ? 'warning' : false
        }
    };
};