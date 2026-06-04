import { parseArgs } from 'node:util';
import { readFileSync, writeFileSync } from 'node:fs';
import { styleText } from 'node:util';

const usage = `
Uso: node analizar.js --file <ruta> [--output <ruta>]

Opciones:
  -f, --file    Ruta del archivo de texto a analizar (obligatorio)
  -o, --output  Ruta del archivo donde guardar el resumen (opcional)
  -h, --help    Muestra este mensaje de uso y finaliza
`;

let args;
try {
  args = parseArgs({
    options: {
      file:   { type: 'string',  short: 'f' },
      output: { type: 'string',  short: 'o' },
      help:   { type: 'boolean', short: 'h' },
    },
  });
} catch (err) {
  console.error(styleText('red', `Error de argumentos: ${err.message}`));
  console.log(usage);
  process.exit(0);
}

const { file, output, help } = args.values;

if (help || !file) {
  console.log(usage);
  process.exit(0);
}

let contenido;
try {
  contenido = readFileSync(file, 'utf-8');
} catch (err) {
  console.error(styleText('red', `Error al leer el archivo: ${err.message}`));
  process.exit(1);
}

const lineas     = contenido.split('\n').length;
const palabras   = contenido.trim() === '' ? 0 : contenido.trim().split(/\s+/).length;
const caracteres = contenido.length;

console.log(styleText('cyan',    `Archivo analizado: ${file}`));
console.log(styleText('green',   `Líneas:     ${lineas}`));
console.log(styleText('yellow',  `Palabras:   ${palabras}`));
console.log(styleText('magenta', `Caracteres: ${caracteres}`));

if (output) {
  const resumen =
    `Archivo analizado: ${file}\n` +
    `Líneas:     ${lineas}\n` +
    `Palabras:   ${palabras}\n` +
    `Caracteres: ${caracteres}\n`;

  try {
    writeFileSync(output, resumen, 'utf-8');
    console.log(styleText('blue', `Resumen guardado en: ${output}`));
  } catch (err) {
    console.error(styleText('red', `Error al escribir el archivo: ${err.message}`));
    process.exit(1);
  }
}
