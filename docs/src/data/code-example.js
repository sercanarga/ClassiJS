export const codeBlockExample = (page) => {
  const numbered = page === "code-block-numbered";
  const wrapped = page === "code-block-wrapped";
  const editable = page === "code-block-editable";
  const source = wrapped
    ? "const message = 'Long lines can wrap within the code block instead of requiring horizontal scrolling, keeping the entire example visible on smaller screens.';"
    : "const message = 'Hello, ClassiJS!';\nconsole.log(message);";
  return `---
import { CodeBlock } from 'classijs';
import 'classijs/styles.css';

const source = ${JSON.stringify(source)};
---
<CodeBlock code={source} lang="js"${numbered ? ' title="example.js" lineNumbers' : ""}${wrapped ? " wrap" : ""}${editable ? " editable" : ""} />`;
};
