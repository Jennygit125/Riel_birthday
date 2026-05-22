// Generated using webpack-cli https://github.com/webpack/webpack-cli

const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');

const stylesHandler = MiniCssExtractPlugin.loader;



/** @type {import("webpack").Configuration} */
const config = {
    entry: {
        main: './src/flesh.js',
        page: './src/page.js',
        introText: './src/intro-text.js'
    },
    output: {
        path: path.resolve(__dirname, 'dist'),
        filename: '[name].bundle.js',
        publicPath: '/',
        clean: true,
    },
    devServer: {
        open: true,
        host: 'localhost',
        // Match production (Vercel rewrite + Express): intro redirects to /birthday
        historyApiFallback: {
            rewrites: [
                { from: /^\/intro-text\/?$/, to: '/intro-text.html' },
                { from: /^\/page\/?$/, to: '/page.html' },
            ],
        },
    },
    plugins: [
        new HtmlWebpackPlugin({
            template: './src/index.html',
            chunks: ['main'],
        }),
        new HtmlWebpackPlugin({
            template: './src/page.html',
            filename: 'page.html',
            chunks: ['page'],
        }),
        new HtmlWebpackPlugin({
            template: './src/intro-text.html',
            filename: 'intro-text.html',
            chunks: ['introText'],
        }),

        new MiniCssExtractPlugin(),

        // Add your plugins here
        // Learn more about plugins from https://webpack.js.org/configuration/plugins/
    ],
    module: {
        rules: [
            {
                test: /\.(js|jsx)$/i,
                loader: 'babel-loader',
                exclude: /node_modules/,
            },
            {
                test: /\.css$/i,
                use: [stylesHandler, 'css-loader', 'postcss-loader'],
            },
            {
                test: /\.(png|jpg|gif|avif|mp4|mp3)$/i,
                type: 'asset/resource',
            },
            {
                test: /\.(eot|svg|ttf|woff|woff2)$/i,
                type: 'asset/inline',
            },
            {
                test: /\.html$/i,
                use: ['html-loader'],
            },

            // Add your rules for custom modules here
            // Learn more about loaders from https://webpack.js.org/loaders/
        ],
    },
};

module.exports = (env, argv) => {
    const isProduction =
        argv?.mode === 'production' ||
        process.env.NODE_ENV === 'production';
    config.mode = isProduction ? 'production' : 'development';

    // Large bundled mp4/mp3 exceed webpack defaults; keep checks without noisy false positives.
    if (isProduction) {
        config.performance = {
            maxAssetSize: 12 * 1024 * 1024,
            maxEntrypointSize: 512 * 1024,
        };
    }

    return config;
};
