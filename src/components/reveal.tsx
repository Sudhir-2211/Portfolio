export function Kinetic({children}: {children:string}) {
  return <span data-kinetic><span className="sr-only">{children}</span>
    {children.split(" ").map((word,index)=><span className="kinetic-mask" key={index} aria-hidden="true"><span className="kinetic-word">{word}</span></span>)}
  </span>;
}

