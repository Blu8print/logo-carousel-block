/**
 * Creates a proper WordPress plugin zip with:
 * - Forward-slash paths (Linux server compatible)
 * - All files wrapped inside a logo-carousel-block/ root folder
 */

const AdmZip = require( 'adm-zip' );
const { sync: glob } = require( 'fast-glob' );
const path = require( 'path' );
const fs = require( 'fs' );

const pluginSlug = 'logo-carousel-block';
const outputPath = path.resolve( __dirname, `../${ pluginSlug }.zip` );

const zip = new AdmZip();

const files = glob(
    [
        'logo-carousel-block.php',
        'includes/**/*',
        'build/**/*',
    ],
    { onlyFiles: true }
);

if ( files.length === 0 ) {
    console.error( 'No files found. Run npm run build first.' );
    process.exit( 1 );
}

files.forEach( ( file ) => {
    const dir = path.dirname( file );
    // Place every file inside logo-carousel-block/ wrapper folder
    const zipDir = dir === '.' ? pluginSlug : `${ pluginSlug }/${ dir }`;
    zip.addLocalFile( file, zipDir );
} );

if ( fs.existsSync( outputPath ) ) {
    fs.unlinkSync( outputPath );
}

zip.writeZip( outputPath );

console.log( `\nCreated: ${ outputPath }` );
console.log( `\nContents:` );
zip.getEntries().forEach( ( entry ) => {
    if ( ! entry.isDirectory ) {
        console.log( `  ${ entry.entryName }` );
    }
} );
