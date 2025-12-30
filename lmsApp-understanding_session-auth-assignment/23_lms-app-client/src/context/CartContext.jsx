import { createContext, useContext, useState } from "react";
import { addToCartApi, getCartApi, removeFromCartApi } from "../api/cartApi";

const CartContext = createContext(undefined);

export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);

  const getCartItems = async () => {
    const data = await getCartApi();
    console.log("data", data);

    const cartItems = data?.courses?.map((item) => ({
      ...item.courseId, 
      quantity: item.quantity,
    }));

    console.log(cartItems);

    setCart(cartItems);
  };

  const addToCart = async (course) => {
    const data = await addToCartApi(course._id);
    console.log("data", data);

    const cartItems = data.courses.map((item) => ({
      ...item.courseId, // course fields
      quantity: item.quantity,
    }));

    console.log(cartItems);

    setCart(cartItems);
  };

  const removeFromCart = async (courseId) => {
    const data = await removeFromCartApi(courseId);
    console.log("data", data);

    const cartItems = data.courses.map((item) => ({
      ...item.courseId, // course fields
      quantity: item.quantity,
    }));

    console.log(cartItems);

    setCart(cartItems);
  };

  const cartCount = cart.reduce(
    (total, item) => total + (item.quantity || 1),
    0
  );

  return (
    <CartContext.Provider
      value={{ cart, setCart, addToCart, removeFromCart, getCartItems, cartCount }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
