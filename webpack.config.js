const defaultConfig = require( '@wordpress/scripts/config/webpack.config' );
const path = require( 'path' );

module.exports = {
    ...defaultConfig,
    entry: {
        'blocks/logo-carousel/index': path.resolve( process.cwd(), 'src/blocks/logo-carousel', 'index.js' ),
        'blocks/logo-carousel/view': path.resolve( process.cwd(), 'src/blocks/logo-carousel', 'view.js' ),
        'global/index': path.resolve( process.cwd(), 'src/global', 'index.js' ),
    },
    output: {
        ...defaultConfig.output,
        path: path.resolve( process.cwd(), 'build' ),
    },
};
