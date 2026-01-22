import React, { createContext, useContext, useEffect, useState } from "react"
import axios from "axios"
import { authDataContext } from "./authContext"
import { userDataContext } from "./UserContext"
import { toast } from "react-toastify"

export const shopDataContext = createContext()

function ShopContext({ children }) {
  const [products, setProducts] = useState([])
  const [search, setSearch] = useState("")
  const [showSearch, setShowSearch] = useState(false)
  const [cartItem, setCartItem] = useState({})
  const [loading, setLoading] = useState(false)

  const currency = "₹"
  const delivery_fee = 40

  const { serverUrl } = useContext(authDataContext)
  const { userData } = useContext(userDataContext)

  // 🔹 get products
  const getProducts = async () => {
    try {
      const result = await axios.get(serverUrl + "/api/product/list")
      setProducts(result.data)
    } catch (error) {
      console.log(error)
    }
  }

  // 🔹 add to cart
  const addtoCart = async (itemId, size) => {
    if (!size) {
      toast.error("Select Size")
      return
    }

    const cartData = structuredClone(cartItem)

    if (!cartData[itemId]) cartData[itemId] = {}
    cartData[itemId][size] = (cartData[itemId][size] || 0) + 1

    setCartItem(cartData)

    if (userData) {
      try {
        setLoading(true)
        await axios.post(
          serverUrl + "/api/cart/add",
          { itemId, size },
          { withCredentials: true }
        )
        toast.success("Product Added")
      } catch (error) {
        toast.error("Add Cart Error")
      } finally {
        setLoading(false)
      }
    }
  }

  // 🔹 get user cart
  const getUserCart = async () => {
    try {
      const result = await axios.post(
        serverUrl + "/api/cart/get",
        {},
        { withCredentials: true }
      )
      setCartItem(result.data)
    } catch (error) {
      console.log(error)
    }
  }

  // 🔹 update quantity
  const updateQuantity = async (itemId, size, quantity) => {
    const cartData = structuredClone(cartItem)
    cartData[itemId][size] = quantity
    setCartItem(cartData)

    if (userData) {
      try {
        await axios.post(
          serverUrl + "/api/cart/update",
          { itemId, size, quantity },
          { withCredentials: true }
        )
      } catch (error) {
        console.log(error)
      }
    }
  }

  // 🔹 cart count
  const getCartCount = () => {
    let total = 0
    for (const item in cartItem) {
      for (const size in cartItem[item]) {
        total += cartItem[item][size]
      }
    }
    return total
  }

  // 🔹 cart amount
  const getCartAmount = () => {
    let total = 0
    for (const item in cartItem) {
      const product = products.find(p => p._id === item)
      if (!product) continue
      for (const size in cartItem[item]) {
        total += product.price * cartItem[item][size]
      }
    }
    return total
  }

  useEffect(() => {
    getProducts()
    getUserCart()
  }, [])

  const value = {
    products,
    currency,
    delivery_fee,
    search,
    setSearch,
    showSearch,
    setShowSearch,
    cartItem,
    addtoCart,
    getCartCount,
    updateQuantity,
    getCartAmount,
    loading,
  }

  return (
    <shopDataContext.Provider value={value}>
      {children}
    </shopDataContext.Provider>
  )
}

export default ShopContext