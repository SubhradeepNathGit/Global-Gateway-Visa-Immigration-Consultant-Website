import React, { createContext, useContext, useState, useEffect } from "react";
import { supabase } from "../Supabase/supabaseClient";
import toast from "react-hot-toast";

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [visaCart, setVisaCart] = useState([]);
  const [courseCart, setCourseCart] = useState([]);
  const [allCartItems, setAllCartItems] = useState([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const fetchCartData = async () => {
    const { data: userData } = await supabase.auth.getUser();
    const userId = userData?.user?.id;
    if (!userId) return;

    // Fetch visa items
    const { data: visaItems } = await supabase
      .from("Visa Cart")
      .select("*")
      .eq("user_id", userId);

    // Fetch course items
    const { data: courseItems } = await supabase
      .from("Course Cart")
      .select("*")
      .eq("user_id", userId);

    // ✅ Handle visa items (assuming they have quantity column)
    const visaWithQty = visaItems?.map((v) => ({
      ...v,
      quantity: v.quantity ?? 1,
      type: "visa",
      displayName: v.name, // Visa items use 'name' field
    })) || [];

    // ✅ Handle course items (NO quantity column in your Course Cart table)
    const courseWithQty = courseItems?.map((c) => ({
      ...c,
      quantity: 1, // Fixed quantity since Course Cart table doesn't have quantity column
      type: "course",
      displayName: c.course_name, // Course items use 'course_name' field
    })) || [];

    setVisaCart(visaWithQty);
    setCourseCart(courseWithQty);
    setAllCartItems([...visaWithQty, ...courseWithQty]);
  };

  useEffect(() => {
    fetchCartData();
  }, []);

  const openDrawer = () => setIsDrawerOpen(true);
  const closeDrawer = () => setIsDrawerOpen(false);

  const removeItem = async (type, id) => {
    const table = type === "visa" ? "Visa Cart" : "Course Cart";
    try {
      await supabase.from(table).delete().eq("id", id);
      toast.success(`${type === "visa" ? "Visa" : "Course"} removed from cart`);
      await fetchCartData();
      openDrawer();
    } catch (error) {
      toast.error("Error removing item from cart");
    }
  };

  // ✅ Fixed updateQuantity - only works for visa items since courses don't have quantity column
  const updateQuantity = async (type, id, newQuantity) => {
    if (type === "course") {
      // Course Cart table doesn't have quantity column, so we can't update it
      toast.info("Course quantities are fixed at 1");
      return;
    }

    const table = "Visa Cart"; // Only visa items can have quantity updated
    try {
      await supabase
        .from(table)
        .update({ quantity: Math.max(1, newQuantity) })
        .eq("id", id);
      await fetchCartData();
    } catch (error) {
      toast.error("Error updating quantity");
    }
  };

  // ✅ Fixed handleQuantityChange - only works for visa items
  const handleQuantityChange = (type, id, op) => {
    if (type === "course") {
      toast.info("Course quantities cannot be changed");
      return;
    }

    const targetItem = allCartItems.find(
      (item) => item.id === id && item.type === type
    );
    if (!targetItem) return;

    const newQuantity =
      op === "inc" ? targetItem.quantity + 1 : Math.max(1, targetItem.quantity - 1);
    updateQuantity(type, id, newQuantity);
  };

  // ✅ Fixed addToCart function to handle correct schema for each table
  const addToCart = async (type, item) => {
    const table = type === "visa" ? "Visa Cart" : "Course Cart";

    try {
      console.log("Adding to cart:", { type, table, item });

      // ✅ Check for existing items using correct field names
      let existingItemQuery;
      
      if (type === "visa") {
        // For visa items, check by name
        existingItemQuery = await supabase
          .from(table)
          .select("*")
          .eq("user_id", item.user_id)
          .eq("name", item.name)
          .single();
      } else {
        // For course items, check by course_name
        existingItemQuery = await supabase
          .from(table)
          .select("*")
          .eq("user_id", item.user_id)
          .eq("course_name", item.course_name)
          .single();
      }

      if (existingItemQuery.data) {
        const itemName = type === "visa" ? item.name : item.course_name;
        toast(`${itemName} is already in your cart`);
        return;
      }

      // ✅ Prepare item for insertion - ONLY include fields that exist in the table
      let itemToInsert;
      
      if (type === "visa") {
        // Visa Cart table schema (adjust based on your actual Visa Cart table structure)
        itemToInsert = {
          user_id: item.user_id,
          name: item.name,
          description: item.description,
          image_url: item.image_url, // or img_url - check your Visa Cart table
          price: item.price,
        
        };
      } else {
        // Course Cart table schema (based on your screenshot)
        itemToInsert = {
          user_id: item.user_id,
          course_name: item.course_name,
          description: item.description,
          img_url: item.img_url,
          price: typeof item.price === 'string' ? parseFloat(item.price) : item.price,
        
        };
      }

      console.log("Inserting item:", itemToInsert);

      // ✅ Insert new item
      const { error } = await supabase.from(table).insert([itemToInsert]);
      
      if (error) {
        console.error("Insert error:", error);
        toast.error(`Failed to add item to cart: ${error.message}`);
        return;
      }

      const itemName = type === "visa" ? item.name : item.course_name;
      toast.success(`${itemName} added to cart`);

      await fetchCartData();   
      openDrawer();           
    } catch (error) {
      console.error("Add to cart error:", error.message);
      toast.error("Failed to add item to cart");
    }
  };

  const value = {
    visaCart,
    courseCart,
    allCartItems,    
    isDrawerOpen,
    openDrawer,
    closeDrawer,
    removeItem,
   
   
    fetchCartData,
    addToCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};