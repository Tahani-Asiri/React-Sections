import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";

const menuData = [
  {
    name: "Vanilla Latte",
    photoName: "drinks/vanilla-latte.png",
    ingredients: "Espresso, steamed milk, and vanilla",
    price: 18,
    soldOut: false,
  },
  {
    name: "Iced Matcha",
    photoName: "drinks/iced-matcha.png",
    ingredients: "Matcha, cold milk, and ice",
    price: 22,
    soldOut: false,
  },
  {
    name: "Cappuccino",
    photoName: "drinks/cappuccino.png",
    ingredients: "Espresso, steamed milk, and milk foam",
    price: 16,
    soldOut: false,
  },
  {
    name: "Chocolate Cookie",
    photoName: "drinks/chocolate-cookie.png",
    ingredients: "Butter, brown sugar, and dark chocolate chunks",
    price: 9,
    soldOut: true,
  },
  {
  name: "Spanish Latte",
  ingredients: "Espresso, milk, and sweetened condensed milk",
  price: 21,
  photoName: "drinks/spanish-latte.png",
  soldOut: false,
},
{
  name: "Lotus Cheesecake",
  ingredients: "Cream cheese, Lotus biscuit crust, and biscuit spread",
  price: 24,
  photoName: "drinks/lotus-cheesecake.png",
  soldOut: false,
},
];

function App() {
  return (
    <div className="container">
      <Header />
      <Menu />
      <Footer />
    </div>
  );
}

function Header() {
  return (
    <header className="header">
      <h1>Café Menu</h1>
    </header>
  );
}

function Menu() {
  return (
    <main className="menu">
      <h2>Drinks &amp; Sweets</h2>

      {menuData.length > 0 ? (
        <>
          <p>Fresh coffee, iced matcha, and something sweet.</p>

          <ul className="pizzas">
            {menuData.map((item) => (
              <MenuItem key={item.name} item={item} />
            ))}
          </ul>
        </>
      ) : (
        <p>We're working on our menu. Please come back soon.</p>
      )}
    </main>
  );
}

function MenuItem({ item }) {
  return (
        <li className={item.soldOut ? "pizza sold-out" : "pizza"}>
  <img src={`${process.env.PUBLIC_URL}/${item.photoName}`} alt={item.name} />
  <div>

  </div>
      <div>
        <h3>{item.name}</h3>
        <p>{item.ingredients}</p>
        <span>{item.soldOut ? "SOLD OUT" : `${item.price} SAR`}</span>
      </div>
    </li>
  );
}

function Footer() {
  const hour = new Date().getHours();
  const openHour = 8;
  const closeHour = 22;
  const isOpen = hour >= openHour && hour < closeHour;

  return (
    <footer className="footer">
      {isOpen ? (
        <Order openHour={openHour} closeHour={closeHour} />
      ) : (
        <p>
          We're closed. Visit us between {openHour}:00 and {closeHour}:00.
        </p>
      )}
    </footer>
  );
}

function Order({ openHour, closeHour }) {
  return (
    <div className="order">
      <p>
        We're open from {openHour}:00 to {closeHour}:00. Come visit us!
      </p>
      <button className="btn" type="button">Order</button>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);