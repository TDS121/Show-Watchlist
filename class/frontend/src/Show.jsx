// From lab 8 - Contact.jsx: one card, filled in from props
// Shows one TV show: poster, title and the year if there is one.
// Clicking the poster opens the details box (props.onOpen).
// The parent decides what goes under that: stars (props.onRate),
// a main button (props.buttonText) and a second button (props.secondButtonText).
import Stars from "./Stars.jsx";

function Show(props) {
  return (
    <li className="show">
      <button className="open" onClick={props.onOpen} aria-label={"Details for " + props.title}>
        {props.image ? (
          <img className="poster" src={props.image} alt={props.title} />
        ) : (
          <span className="poster no-poster">No picture</span>
        )}
      </button>
      <h3>{props.title}</h3>
      {props.year && <p>{props.year}</p>}
      {props.onRate && <Stars rating={props.rating} onRate={props.onRate} />}
      {props.buttonText && (
        <button disabled={props.buttonDisabled} onClick={props.onButtonClick}>
          {props.buttonText}
        </button>
      )}
      {props.secondButtonText && (
        <button className="secondary" onClick={props.onSecondButtonClick}>
          {props.secondButtonText}
        </button>
      )}
    </li>
  );
}

export default Show;
