/* eslint-disable react/no-unknown-property */
import {Component} from 'react'

import './index.css'

class Counter extends Component {
  onDecrement = () => {
    const {onDecrement} = this.props
    if (onDecrement) {
      onDecrement()
    }
  }

  onIncrement = () => {
    const {onIncrement} = this.props
    if (onIncrement) {
      onIncrement()
    }
  }

  render() {
    const {
      count = 0,
      decrementTestId = 'decrement-count',
      incrementTestId = 'increment-count',
      countTestId = 'active-count',
    } = this.props

    return (
      <div className="counter-container">
        <button
          type="button"
          className="counter-button"
          testid={decrementTestId}
          onClick={this.onDecrement}
          aria-label="decrement"
        >
          -
        </button>
        <div className="counter-count" testid={countTestId}>
          {count}
        </div>
        <button
          type="button"
          className="counter-button"
          testid={incrementTestId}
          onClick={this.onIncrement}
          aria-label="increment"
        >
          +
        </button>
      </div>
    )
  }
}

export default Counter
