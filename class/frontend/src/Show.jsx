// From lab 8 - Contact.jsx: one card, filled in from props
// Shows one TV show: poster, title, the year if there is one,
// and a button if the parent gives it one (Add to watchlist or Remove)
function Show(props) {
  return (
    <li className="show">
      {props.image ? (
        <img className="poster" src={props.image} alt={props.title} />
      ) : (
        <div className="poster no-poster">No picture</div>
      )}
      <h3>{props.title}</h3>
      {props.year && <p>{props.year}</p>}
      {props.buttonText && (
        <button disabled={props.buttonDisabled} onClick={props.onButtonClick}>
          {props.buttonText}
        </button>
      )}
    </li>
  );
}

export default Show;
