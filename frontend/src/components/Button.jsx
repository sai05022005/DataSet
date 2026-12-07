export function Button({ kind = '', type = 'button', ...props }) {
  return <button className={`button ${kind}`} type={type} {...props} />;
}
