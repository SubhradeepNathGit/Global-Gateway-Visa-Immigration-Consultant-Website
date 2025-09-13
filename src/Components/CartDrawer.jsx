import React, { useEffect } from "react";
import {
  Drawer,
  Box,
  Typography,
  IconButton,
  Button,
  List,
  ListItem,
  Divider,
  Avatar,
} from "@mui/material";
import { Close, ShoppingCart, Delete } from "@mui/icons-material";
import { useLocation, useNavigate } from "react-router-dom";
import { useCart } from "../Components/CartProvider";

const CartDrawer = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    allCartItems,
    isDrawerOpen,
    closeDrawer,
    removeItem,
  } = useCart();

  useEffect(() => {
    if (isDrawerOpen) {
      closeDrawer();
    }
  }, [location.pathname]);

  const filteredCartItems = allCartItems.filter((item) => {
    if (location.pathname.includes("visa")) return item.type === "visa";
    if (location.pathname.includes("coachingcards")) return item.type === "course";
    return true;
  });

  const visaCharges = {
    immigrationHealthSurcharge: 85000,
    tbTest: 3000,
    biometricVfsCharges: 1000
  };

  const gstRates = {
    cgst: 0.09,
    sgst: 0.09
  };

  let base = 0;
  let subtotal = 0;
  let cgstAmount = 0;
  let sgstAmount = 0;

  if (location.pathname.includes("visa")) {
    base = filteredCartItems.reduce((acc, item) => acc + item.price, 0);
    subtotal = base + visaCharges.immigrationHealthSurcharge + visaCharges.tbTest + visaCharges.biometricVfsCharges;
  } else if (location.pathname.includes("coachingcards")) {
    base = filteredCartItems.reduce((acc, item) => acc + parseInt(item.price || "0"), 0);
    cgstAmount = base * gstRates.cgst;
    sgstAmount = base * gstRates.sgst;
    subtotal = base + cgstAmount + sgstAmount;
  } else {
    subtotal = filteredCartItems.reduce((acc, item) => {
      const price = item.type === "visa" ? item.price : parseInt(item.price || "0");
      return acc + price;
    }, 0);
  }

  const handleCheckout = () => {
    closeDrawer();
    navigate("/checkout");
  };

  const handleViewCart = () => {
    closeDrawer();
    navigate("/cart");
  };

  return (
    <Drawer
      anchor="right"
      open={isDrawerOpen}
      onClose={closeDrawer}
      sx={{
        "& .MuiDrawer-paper": {
          width: { xs: "100%", sm: 400 },
          maxWidth: "100vw",
        },
      }}
    >
      <Box sx={{ p: 2, height: "100%", display: "flex", flexDirection: "column" }}>
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
          <Typography variant="h6" fontWeight="bold" color="green">
            Your Cart ({filteredCartItems.length})
          </Typography>
          <IconButton onClick={closeDrawer} size="small">
            <Close />
          </IconButton>
        </Box>

        <Divider sx={{ mb: 2 }} />

        {filteredCartItems.length === 0 ? (
          <Box
            sx={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <ShoppingCart sx={{ fontSize: 64, color: "text.secondary", mb: 2 }} />
            <Typography variant="body1" color="text.secondary" textAlign="center">
              Your cart is empty
            </Typography>
          </Box>
        ) : (
          <>
            <Box sx={{ flex: 1, overflowY: "auto" }}>
              <List sx={{ p: 0 }}>
                {filteredCartItems.map((item) => {
                  const price = item.type === "visa" ? item.price : parseInt(item.price || "0");
                  return (
                    <ListItem key={`${item.type}-${item.id}`} sx={{ px: 0, py: 2, borderBottom: "1px solid #eee" }}>
                      <Box sx={{ display: "flex", width: "100%", gap: 2 }}>
                        <Avatar
                          src={item.image_url || item.img_url}
                          variant="rounded"
                          sx={{ width: 60, height: 60, flexShrink: 0 }}
                        />
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography variant="body2" fontWeight="medium" noWrap>
                            {item.displayName}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {item.type === "visa" ? "Visa Service" : "Course"}
                          </Typography>
                          <Typography
                            variant="body2"
                            color="success.main"
                            fontWeight="bold"
                            sx={{ mt: 0.5 }}
                          >
                            ₹{price.toLocaleString()}
                          </Typography>

                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              mt: 1,
                            }}
                          >
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                              <Typography variant="body2" fontWeight="bold">
                                ₹{price.toLocaleString()}
                              </Typography>
                              <IconButton
                                size="small"
                                onClick={() => removeItem(item.type, item.id)}
                                sx={{ color: "error.main" }}
                              >
                                <Delete fontSize="small" />
                              </IconButton>
                            </Box>
                          </Box>
                        </Box>
                      </Box>
                    </ListItem>
                  );
                })}
              </List>
            </Box>

            <Divider sx={{ my: 2 }} />

            <Box>
              <Typography variant="h6" fontWeight="bold" sx={{ mb: 1 }}>
                Price Summary
              </Typography>

              {location.pathname.includes("visa") && (
                <>
                  <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
                    <Typography variant="body2">Visa Price</Typography>
                    <Typography variant="body2">₹{base.toLocaleString()}</Typography>
                  </Box>
                  <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
                    <Typography variant="body2">Immigration Health Surcharge</Typography>
                    <Typography variant="body2">₹{visaCharges.immigrationHealthSurcharge.toLocaleString()}</Typography>
                  </Box>
                  <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
                    <Typography variant="body2">TB Test</Typography>
                    <Typography variant="body2">₹{visaCharges.tbTest.toLocaleString()}</Typography>
                  </Box>
                  <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
                    <Typography variant="body2">Biometric/VFS Charges</Typography>
                    <Typography variant="body2">₹{visaCharges.biometricVfsCharges.toLocaleString()}</Typography>
                  </Box>
                </>
              )}

              {location.pathname.includes("coachingcards") && (
                <>
                  <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
                    <Typography variant="body2">Course Price</Typography>
                    <Typography variant="body2">₹{base.toLocaleString()}</Typography>
                  </Box>
                  <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
                    <Typography variant="body2">CGST (9%)</Typography>
                    <Typography variant="body2">₹{cgstAmount.toFixed(2)}</Typography>
                  </Box>
                  <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
                    <Typography variant="body2">SGST (9%)</Typography>
                    <Typography variant="body2">₹{sgstAmount.toFixed(2)}</Typography>
                  </Box>
                </>
              )}

              <Divider sx={{ my: 1 }} />

              <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
                <Typography variant="h6" fontWeight="bold">
                  Subtotal:
                </Typography>
                <Typography variant="h6" fontWeight="bold" color="success.main">
                  ₹{subtotal.toLocaleString()}
                </Typography>
              </Box>

              <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                <Button
                  variant="outlined"
                  fullWidth
                  onClick={handleViewCart}
                  sx={{
                    borderColor: "#ff5252",
                    color: "#ff5252",
                    "&:hover": {
                      borderColor: "#f44336",
                      backgroundColor: "rgba(255, 82, 82, 0.04)",
                    },
                  }}
                >
                  View Cart
                </Button>
                <Button
                  variant="contained"
                  fullWidth
                  onClick={handleCheckout}
                  sx={{
                    backgroundColor: "#ff5252",
                    "&:hover": { backgroundColor: "#f44336" },
                    py: 1.5,
                    fontWeight: "bold",
                  }}
                  disabled={filteredCartItems.length === 0}
                >
                  Proceed to Checkout
                </Button>
              </Box>
            </Box>
          </>
        )}
      </Box>
    </Drawer>
  );
};

export default CartDrawer;
