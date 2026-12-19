/* eslint-disable react/no-unknown-property */
import {Component} from 'react'
import Cookies from 'js-cookie'
import Loader from 'react-loader-spinner'
import {FaStar} from 'react-icons/fa'

import Header from '../Header'
import Footer from '../Footer'
import Counter from '../Counter'
import './index.css'

const apiStatusConstants = {
  initial: 'INITIAL',
  inProgress: 'IN_PROGRESS',
  success: 'SUCCESS',
  failure: 'FAILURE',
}

const getStoredCartData = () => {
  try {
    const raw = localStorage.getItem('cartData')
    return raw ? JSON.parse(raw) : []
  } catch (error) {
    return []
  }
}

class RestaurantDetails extends Component {
  state = {
    apiStatus: apiStatusConstants.initial,
    restaurantData: {},
    foodItemsList: [],
    cartList: getStoredCartData(),
  }

  componentDidMount() {
    this.getRestaurantDetails()
  }

  getRestaurantDetails = async () => {
    this.setState({apiStatus: apiStatusConstants.inProgress})
    const {match} = this.props
    const {params} = match
    const {id} = params
    const jwtToken = Cookies.get('jwt_token')
    const url = `https://apis.ccbp.in/restaurants-list/${id}`
    const options = {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${jwtToken}`,
      },
    }

    try {
      const response = await fetch(url, options)
      if (response.ok) {
        const data = await response.json()
        const formattedRestaurant = {
          id: data.id,
          name: data.name,
          cuisine: data.cuisine,
          location: data.location,
          imageUrl: data.image_url,
          rating: data.rating,
          reviewsCount: data.reviews_count,
          costForTwo: data.cost_for_two,
        }
        const formattedFoodItems = data.food_items.map(item => ({
          id: item.id,
          name: item.name,
          cost: item.cost,
          imageUrl: item.image_url,
          rating: item.rating,
        }))
        this.setState({
          restaurantData: formattedRestaurant,
          foodItemsList: formattedFoodItems,
          apiStatus: apiStatusConstants.success,
        })
      } else {
        this.setState({apiStatus: apiStatusConstants.failure})
      }
    } catch (error) {
      this.setState({apiStatus: apiStatusConstants.failure})
    }
  }

  updateCartStorage = updatedCart => {
    localStorage.setItem('cartData', JSON.stringify(updatedCart))
    this.setState({cartList: updatedCart})
  }

  onAddFoodItem = foodItem => {
    const {cartList} = this.state
    const existingItem = cartList.find(each => each.id === foodItem.id)

    if (existingItem) {
      const updatedCart = cartList.map(each =>
        each.id === foodItem.id ? {...each, quantity: each.quantity + 1} : each,
      )
      this.updateCartStorage(updatedCart)
    } else {
      const newCartItem = {
        cost: foodItem.cost,
        quantity: 1,
        id: foodItem.id,
        imageUrl: foodItem.imageUrl,
        name: foodItem.name,
      }
      this.updateCartStorage([...cartList, newCartItem])
    }
  }

  onIncrementFoodItem = foodId => {
    const {cartList} = this.state
    const updatedCart = cartList.map(each =>
      each.id === foodId ? {...each, quantity: each.quantity + 1} : each,
    )
    this.updateCartStorage(updatedCart)
  }

  onDecrementFoodItem = foodId => {
    const {cartList} = this.state
    const targetItem = cartList.find(each => each.id === foodId)
    if (!targetItem) {
      return
    }

    if (targetItem.quantity <= 1) {
      const updatedCart = cartList.filter(each => each.id !== foodId)
      this.updateCartStorage(updatedCart)
    } else {
      const updatedCart = cartList.map(each =>
        each.id === foodId ? {...each, quantity: each.quantity - 1} : each,
      )
      this.updateCartStorage(updatedCart)
    }
  }

  getFoodItemQuantity = foodId => {
    const {cartList} = this.state
    const found = cartList.find(each => each.id === foodId)
    return found ? found.quantity : 0
  }

  renderRestaurantDetailsView = () => {
    const {restaurantData, foodItemsList} = this.state
    const {
      name,
      cuisine,
      location,
      imageUrl,
      rating,
      reviewsCount,
      costForTwo,
    } = restaurantData

    return (
      <>
        <div className="restaurant-banner-bg">
          <div className="restaurant-banner-content">
            <img
              src={imageUrl}
              alt="restaurant"
              className="restaurant-banner-img"
            />
            <div className="restaurant-banner-info">
              <h1 className="restaurant-banner-name">{name}</h1>
              <p className="restaurant-banner-cuisine">{cuisine}</p>
              <p className="restaurant-banner-location">{location}</p>

              <div className="restaurant-banner-stats">
                <div className="restaurant-stat-block">
                  <div className="restaurant-stat-value">
                    <FaStar />
                    <p className="restaurant-stat-rating">{rating}</p>
                  </div>
                  <p className="restaurant-stat-label">
                    {reviewsCount}+ Ratings
                  </p>
                </div>

                <div className="restaurant-stat-divider" />

                <div className="restaurant-stat-block">
                  <div className="restaurant-stat-value">
                    <p className="restaurant-stat-cost">₹ {costForTwo}</p>
                  </div>
                  <p className="restaurant-stat-label">Cost for two</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <section className="food-items-section">
          <ul className="food-items-list">
            {foodItemsList.map(foodItem => {
              const quantity = this.getFoodItemQuantity(foodItem.id)
              return (
                <li
                  key={foodItem.id}
                  testid="foodItem"
                  className="food-item-card"
                >
                  <img
                    src={foodItem.imageUrl}
                    alt={foodItem.name}
                    className="food-item-img"
                  />
                  <div className="food-item-details">
                    <h2 className="food-item-name">{foodItem.name}</h2>
                    <div className="food-item-cost-row">
                      <span className="food-item-currency">₹</span>
                      <p className="food-item-cost">{foodItem.cost}</p>
                    </div>
                    <div className="food-item-rating">
                      <FaStar className="food-star-icon" />
                      <p className="food-item-rating-text">{foodItem.rating}</p>
                    </div>
                    {quantity === 0 ? (
                      <button
                        type="button"
                        className="add-food-btn"
                        onClick={() => this.onAddFoodItem(foodItem)}
                      >
                        Add
                      </button>
                    ) : (
                      <div className="food-counter-wrapper">
                        <Counter
                          count={quantity}
                          onDecrement={() =>
                            this.onDecrementFoodItem(foodItem.id)
                          }
                          onIncrement={() =>
                            this.onIncrementFoodItem(foodItem.id)
                          }
                          decrementTestId="decrement-count"
                          incrementTestId="increment-count"
                          countTestId="active-count"
                        />
                      </div>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        </section>
      </>
    )
  }

  renderContent = () => {
    const {apiStatus} = this.state

    switch (apiStatus) {
      case apiStatusConstants.inProgress:
        return (
          <div
            testid="restaurant-details-loader"
            className="restaurant-loader-container"
          >
            <Loader type="TailSpin" color="#F7931E" height={50} width={50} />
          </div>
        )
      case apiStatusConstants.success:
        return this.renderRestaurantDetailsView()
      case apiStatusConstants.failure:
        return (
          <div className="restaurant-failure-view">
            <p>Failed to load restaurant details.</p>
            <button
              type="button"
              className="retry-btn"
              onClick={this.getRestaurantDetails}
            >
              Retry
            </button>
          </div>
        )
      default:
        return null
    }
  }

  render() {
    return (
      <div className="restaurant-details-page">
        <Header />
        {this.renderContent()}
        <Footer />
      </div>
    )
  }
}

export default RestaurantDetails
