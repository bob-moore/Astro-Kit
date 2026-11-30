import { writeFile } from 'node:fs/promises';

import { format, resolveConfig } from 'prettier';
import { compile } from 'sass';

const source = 'src/styles/button.scss';
const destination = 'src/styles/button.css';
const result = compile(source, { style: 'expanded' });
const prettierConfig = await resolveConfig(destination);
const css = await format(result.css, {
	...prettierConfig,
	filepath: destination,
});

await writeFile(destination, css);
