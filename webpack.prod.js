const HtmlWebPackPlugin    = require('html-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const CopyPlugin           = require('copy-webpack-plugin');
const TerserPlugin         = require('terser-webpack-plugin');
const CssMinimizerPlugin   = require('css-minimizer-webpack-plugin');
const path                 = require('path');

module.exports = {
    mode: 'production',
    output: {
        path:       path.resolve(__dirname, 'dist'),
        filename:   'main.[contenthash].js',
        publicPath: '/CABA-Salud/',   // ← nombre exacto del repo en GitHub
        clean:      true,
    },
    module: {
        rules: [
            {
                test: /\.html$/,
                loader: 'html-loader',
                options: { sources: false },
            },
            {
                test: /\.css$/i,
                exclude: /styles.css$/,
                use: ['style-loader', 'css-loader'],
            },
            {
                test: /styles.css$/,
                use: [MiniCssExtractPlugin.loader, 'css-loader'],
            },
            {
                test: /\.(png|jpe?g|gif)$/,
                loader: 'file-loader',
                options: { outputPath: 'assets/images' },
            },
        ],
    },
    optimization: {
        minimizer: [new TerserPlugin(), new CssMinimizerPlugin()],
    },
    plugins: [
        new HtmlWebPackPlugin({
            template: './src/index.html',
            filename: './index.html',
            inject:   'body',
        }),
        new MiniCssExtractPlugin({
            filename:     'style.[contenthash].css',
            ignoreOrder:  true,
        }),
        new CopyPlugin({
            patterns: [
                { from: 'src/assets/', to: 'assets/', noErrorOnMissing: true },
            ],
        }),
    ],
};
