// New (no lab covers it), built like lab 8's map: five star buttons in a row.
// props.rating is how many stars the show has (1 to 5, or null for none yet).
// props.onRate is called with the number of the star that was clicked.
function Stars(props) {
  const numbers = [1, 2, 3, 4, 5];

  // Makes one star. Stars up to the rating are gold, the rest are grey.
  function createStar(number) {
    return (
      <button
        key={number}
        type="button"
        className={number <= props.rating ? "star filled" : "star"}
        aria-label={number + " out of 5 stars"}
        onClick={function () {
          // Clicking the rating it already has takes the stars away again
          props.onRate(number === props.rating ? null : number);
        }}
      >
        ★
      </button>
    );
  }

  return <div className="stars">{numbers.map(createStar)}</div>;
}

export default Stars;
