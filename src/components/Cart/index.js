/* eslint-disable react/no-unknown-property */
import {Component} from 'react'
import {Link} from 'react-router-dom'
import {FaCheckCircle} from 'react-icons/fa'

import Header from '../Header'
import Footer from '../Footer'
import Counter from '../Counter'
import emptyCartImg from '../../assets/empty-cart.svg'
import './index.css'

const getStoredCartData = () => {
  try {
    const raw = localStorage.getItem('cartData')
    return raw ? JSON.parse(raw) : []
  } catch (error) {
    return []
  }
}

class Cart extends Component {
  state = {
    cartList: getStoredCartData(),
    isOrderPlaced: false,
  }

  updateCartStorage = updatedCart => {
    localStorage.setItem('cartData', JSON.stringify(updatedCart))
    this.setState({cartList: updatedCart})
  }

  onIncrementQuantity = itemId => {
    const {cartList} = this.state
    const updatedCart = cartList.map(each =>
      each.id === itemId ? {...each, quantity: each.quantity + 1} : each,
    )
    this.updateCartStorage(updatedCart)
  }

  onDecrementQuantity = itemId => {
    const {cartList} = this.state
    const targetItem = cartList.find(each => each.id === itemId)
    if (!targetItem) {
      return
    }

    if (targetItem.quantity <= 1) {
      const updatedCart = cartList.filter(each => each.id !== itemId)
      this.updateCartStorage(updatedCart)
    } else {
      const updatedCart = cartList.map(each =>
        each.id === itemId ? {...each, quantity: each.quantity - 1} : each,
      )
      this.updateCartStorage(updatedCart)
    }
  }

  onPlaceOrder = () => {
    localStorage.removeItem('cartData')
    this.setState({cartList: [], isOrderPlaced: true})
  }

  getTotalPrice = () => {
    const {cartList} = this.state
    return cartList.reduce(
      (total, item) => total + item.cost * item.quantity,
      0,
    )
  }

  renderEmptyCartView = () => (
    <div className="empty-cart-container">
      <img src={emptyCartImg} alt="empty cart" className="empty-cart-img" />
      <h1 className="empty-cart-heading">No Order Yet!</h1>
      <p className="empty-cart-desc">
        Your cart is empty. Add something from the menu.
      </p>
      <Link to="/" className="cart-nav-link">
        <button type="button" className="order-now-btn">
          Order Now
        </button>
      </Link>
    </div>
  )

  renderPaymentSuccessView = () => (
    <div className="payment-success-container">
      <FaCheckCircle className="payment-success-icon" />
      <h1 className="payment-success-heading">Payment Successful</h1>
      <p className="payment-success-desc">
        Thank you for ordering Your payment is successfully completed.
      </p>
      <Link to="/" className="cart-nav-link">
        <button type="button" className="go-home-btn">
          Go To Home Page
        </button>
      </Link>
    </div>
  )

  renderCartItemsView = () => {
    const {cartList} = this.state
    const totalPrice = this.getTotalPrice()

    return (
      <div className="cart-content-card">
        <div className="cart-table-header">
          <span className="cart-header-item">Item</span>
          <span className="cart-header-qty">Quantity</span>
          <span className="cart-header-price">Price</span>
        </div>

        <ul className="cart-items-list">
          {cartList.map(item => (
            <li key={item.id} testid="cartItem" className="cart-item-row">
              <img
                src={item.imageUrl}
                alt={item.name}
                className="cart-item-img"
              />
              <h2 className="cart-item-name">{item.name}</h2>
              <div className="cart-item-qty">
                <Counter
                  count={item.quantity}
                  onDecrement={() => this.onDecrementQuantity(item.id)}
                  onIncrement={() => this.onIncrementQuantity(item.id)}
                  decrementTestId="decrement-quantity"
                  incrementTestId="increment-quantity"
                  countTestId="item-quantity"
                />
              </div>
              <p className="cart-item-price">
                ₹ {item.cost * item.quantity}.00
              </p>
            </li>
          ))}
        </ul>

        <hr className="cart-divider" />

        <div className="cart-summary-row">
          <h2 className="cart-total-label">Order Total:</h2>
          <p className="cart-total-price" testid="total-price">
            ₹ {totalPrice}.00
          </p>
        </div>

        <div className="cart-place-order-row">
          <button
            type="button"
            className="place-order-btn"
            onClick={this.onPlaceOrder}
          >
            Place Order
          </button>
        </div>
      </div>
    )
  }

  renderCartBody = () => {
    const {cartList, isOrderPlaced} = this.state

    if (isOrderPlaced) {
      return this.renderPaymentSuccessView()
    }

    if (cartList.length === 0) {
      return this.renderEmptyCartView()
    }

    return this.renderCartItemsView()
  }

  render() {
    return (
      <div className="cart-page">
        <Header />
        <main className="cart-main">{this.renderCartBody()}</main>
        <Footer />
      </div>
    )
  }
}

export default Cart
