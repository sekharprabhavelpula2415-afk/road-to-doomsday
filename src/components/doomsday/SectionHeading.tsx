import { Fragment } from "react";

export function MotionWords({ text }: { text: string }) {
  return text.split(" ").map((word, index) => (
    <Fragment key={index}>
      {index > 0 && " "}
      <span className="dd-heading-mask"><span className="dd-heading-word">{word}</span></span>
    </Fragment>
  ));
}

export function SectionHeading({ id, title }: { id: string; title: string }) {
  return <h2 id={id}><MotionWords text={title} /></h2>;
}
