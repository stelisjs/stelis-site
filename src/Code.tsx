const comment = /(\/\/.*$|(?<=\s{2})#.*$)/gm;

export function Code({ children }: { children: string }) {
  return (
    <pre>
      <code>
        {children.split(comment).map((part, index) =>
          index % 2 === 1 ? (
            <span key={index} className="c">
              {part}
            </span>
          ) : (
            part
          ),
        )}
      </code>
    </pre>
  );
}
