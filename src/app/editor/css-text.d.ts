/** A stylesheet imported as text: import css from './file.css' with { loader: 'text' }. */
declare module '*.css' {
  const text: string;
  export default text;
}
