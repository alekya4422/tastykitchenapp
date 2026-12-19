/* eslint-disable react/no-unknown-property */
import {Component} from 'react'
import {Link} from 'react-router-dom'
import Cookies from 'js-cookie'
import Loader from 'react-loader-spinner'
import Slider from 'react-slick'
import {BsFilterLeft, BsSearch} from 'react-icons/bs'
import {FaStar} from 'react-icons/fa'
import {IoIosArrowBack, IoIosArrowForward} from 'react-icons/io'

import Header from '../Header'
import Footer from '../Footer'
import './index.css'

const apiStatusConstants = {
  initial: 'INITIAL',
  inProgress: 'IN_PROGRESS',
  success: 'SUCCESS',
  failure: 'FAILURE',
}

const defaultSortByOptions = [
  {
    id: 0,
    displayText: 'Highest',
    value: 'Highest',
  },
  {
    id: 2,
    displayText: 'Lowest',
    value: 'Lowest',
  },
]

const LIMIT = 9

class Home extends Component {
  state = {
    offersApiStatus: apiStatusConstants.initial,
    offersList: [],
    restaurantsApiStatus: apiStatusConstants.initial,
    restaurantsList: [],
    activePage: 1,
    totalRestaurants: 0,
    selectedSortByValue: 'Lowest',
    searchInput: '',
  }

  componentDidMount() {
    this.getOffers()
    this.getRestaurantsList()
  }

  getOffers = async () => {
    this.setState({offersApiStatus: apiStatusConstants.inProgress})
    const jwtToken = Cookies.get('jwt_token')
    const url = 'https://apis.ccbp.in/restaurants-list/offers'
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
        const formattedOffers = data.offers.map(each => ({
          id: each.id,
          imageUrl: each.image_url,
        }))
        this.setState({
          offersList: formattedOffers,
          offersApiStatus: apiStatusConstants.success,
        })
      } else {
        this.setState({offersApiStatus: apiStatusConstants.failure})
      }
    } catch (error) {
      this.setState({offersApiStatus: apiStatusConstants.failure})
    }
  }

  getRestaurantsList = async () => {
    this.setState({restaurantsApiStatus: apiStatusConstants.inProgress})
    const {activePage, selectedSortByValue, searchInput} = this.state
    const offset = (activePage - 1) * LIMIT
    const jwtToken = Cookies.get('jwt_token')

    let url = `https://apis.ccbp.in/restaurants-list?offset=${offset}&limit=${LIMIT}&sort_by_rating=${selectedSortByValue}`
    if (searchInput.trim() !== '') {
      url = `${url}&search=${encodeURIComponent(searchInput.trim())}`
    }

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
        const formattedRestaurants = data.restaurants.map(each => ({
          id: each.id,
          name: each.name,
          cuisine: each.cuisine,
          imageUrl: each.image_url,
          userRating: {
            rating: each.user_rating.rating,
            totalReviews: each.user_rating.total_reviews,
            ratingColor: each.user_rating.rating_color,
          },
        }))
        this.setState({
          restaurantsList: formattedRestaurants,
          totalRestaurants: data.total,
          restaurantsApiStatus: apiStatusConstants.success,
        })
      } else {
        this.setState({restaurantsApiStatus: apiStatusConstants.failure})
      }
    } catch (error) {
      this.setState({restaurantsApiStatus: apiStatusConstants.failure})
    }
  }

  onChangeSortBy = event => {
    this.setState(
      {
        selectedSortByValue: event.target.value,
        activePage: 1,
      },
      this.getRestaurantsList,
    )
  }

  onChangeSearchInput = event => {
    this.setState({searchInput: event.target.value})
  }

  onSearchKeyDown = event => {
    if (event.key === 'Enter') {
      this.setState({activePage: 1}, this.getRestaurantsList)
    }
  }

  onClickSearch = () => {
    this.setState({activePage: 1}, this.getRestaurantsList)
  }

  onClearSearch = () => {
    this.setState({searchInput: '', activePage: 1}, this.getRestaurantsList)
  }

  onClickLeftArrow = () => {
    const {activePage} = this.state
    if (activePage > 1) {
      this.setState(
        prevState => ({activePage: prevState.activePage - 1}),
        this.getRestaurantsList,
      )
    }
  }

  onClickRightArrow = () => {
    const {activePage, totalRestaurants} = this.state
    const totalPages = Math.ceil(totalRestaurants / LIMIT)
    if (activePage < totalPages) {
      this.setState(
        prevState => ({activePage: prevState.activePage + 1}),
        this.getRestaurantsList,
      )
    }
  }

  renderOffersCarousel = () => {
    const {offersList} = this.state
    const settings = {
      dots: true,
      infinite: true,
      speed: 500,
      slidesToShow: 1,
      slidesToScroll: 1,
      autoplay: true,
      autoplaySpeed: 4000,
      arrows: false,
    }

    return (
      <div className="offers-section">
        <Slider {...settings}>
          {offersList.map(offer => (
            <div key={offer.id} className="offer-slide">
              <img
                src={offer.imageUrl}
                alt="offer"
                className="offer-banner-img"
              />
            </div>
          ))}
        </Slider>
      </div>
    )
  }

  renderOffersSection = () => {
    const {offersApiStatus} = this.state

    switch (offersApiStatus) {
      case apiStatusConstants.inProgress:
        return (
          <div
            testid="restaurants-offers-loader"
            className="offers-loader-container"
          >
            <Loader type="TailSpin" color="#F7931E" height={50} width={50} />
          </div>
        )
      case apiStatusConstants.success:
        return this.renderOffersCarousel()
      case apiStatusConstants.failure:
        return (
          <div className="home-failure-view">
            <p>Failed to load offers.</p>
            <button
              type="button"
              className="retry-btn"
              onClick={this.getOffers}
            >
              Retry
            </button>
          </div>
        )
      default:
        return null
    }
  }

  renderRestaurantsList = () => {
    const {restaurantsList, activePage, totalRestaurants} = this.state
    const totalPages = Math.max(1, Math.ceil(totalRestaurants / LIMIT))

    if (restaurantsList.length === 0) {
      return (
        <div className="home-failure-view">
          <h2>No Restaurants Found</h2>
          <p>Try searching with a different restaurant name.</p>
          <button
            type="button"
            className="retry-btn"
            onClick={this.onClearSearch}
          >
            Show All Restaurants
          </button>
        </div>
      )
    }

    return (
      <>
        <ul className="restaurants-list">
          {restaurantsList.map(restaurant => (
            <li
              key={restaurant.id}
              testid="restaurant-item"
              className="restaurant-list-item"
            >
              <Link
                to={`/restaurant/${restaurant.id}`}
                className="restaurant-card-link"
              >
                <img
                  src={restaurant.imageUrl}
                  alt="restaurant"
                  className="restaurant-thumbnail"
                />
                <div className="restaurant-info">
                  <h1 className="restaurant-name">{restaurant.name}</h1>
                  <p className="restaurant-cuisine">{restaurant.cuisine}</p>
                  <div className="restaurant-rating-row">
                    <FaStar className="star-icon" />
                    <span className="restaurant-rating">
                      {restaurant.userRating.rating}
                    </span>
                    <span className="restaurant-reviews">
                      ({restaurant.userRating.totalReviews} ratings)
                    </span>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>

        <div className="pagination-container">
          <button
            type="button"
            testid="pagination-left-button"
            className="pagination-btn"
            onClick={this.onClickLeftArrow}
            disabled={activePage === 1}
            aria-label="previous page"
          >
            <IoIosArrowBack />
          </button>
          <p className="pagination-text">
            <span testid="active-page-number">{activePage}</span> of{' '}
            {totalPages}
          </p>
          <button
            type="button"
            testid="pagination-right-button"
            className="pagination-btn"
            onClick={this.onClickRightArrow}
            disabled={activePage === totalPages}
            aria-label="next page"
          >
            <IoIosArrowForward />
          </button>
        </div>
      </>
    )
  }

  renderRestaurantsSection = () => {
    const {restaurantsApiStatus} = this.state

    switch (restaurantsApiStatus) {
      case apiStatusConstants.inProgress:
        return (
          <div
            testid="restaurants-list-loader"
            className="restaurants-loader-container"
          >
            <Loader type="TailSpin" color="#F7931E" height={50} width={50} />
          </div>
        )
      case apiStatusConstants.success:
        return this.renderRestaurantsList()
      case apiStatusConstants.failure:
        return (
          <div className="home-failure-view">
            <p>Failed to load restaurants.</p>
            <button
              type="button"
              className="retry-btn"
              onClick={this.getRestaurantsList}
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
    const {selectedSortByValue, searchInput} = this.state
    const {sortByOptions = defaultSortByOptions} = this.props

    return (
      <div className="home-page">
        <Header />
        <main className="home-main">
          {this.renderOffersSection()}

          <section className="popular-restaurants-section">
            <div className="popular-restaurants-header">
              <div>
                <h1 className="popular-title">Popular Restaurants</h1>
                <p className="popular-subtitle">
                  Select Your favourite restaurant special dish and make your
                  day happy...
                </p>
              </div>

              <div className="popular-controls-row">
                <div className="search-box">
                  <input
                    type="search"
                    className="search-input"
                    placeholder="Search restaurants..."
                    value={searchInput}
                    onChange={this.onChangeSearchInput}
                    onKeyDown={this.onSearchKeyDown}
                    aria-label="search restaurants"
                  />
                  <button
                    type="button"
                    className="search-btn"
                    onClick={this.onClickSearch}
                    aria-label="search"
                  >
                    <BsSearch />
                  </button>
                </div>

                <div className="sort-by-container">
                  <BsFilterLeft className="sort-icon" />
                  <label htmlFor="sortBy" className="sort-label">
                    Sort by
                  </label>
                  <select
                    id="sortBy"
                    value={selectedSortByValue}
                    onChange={this.onChangeSortBy}
                    className="sort-select"
                  >
                    {sortByOptions.map(each => (
                      <option key={each.id} value={each.value}>
                        {each.displayText}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {this.renderRestaurantsSection()}
          </section>
        </main>
        <Footer />
      </div>
    )
  }
}

export default Home
