import { useEffect, useRef, useState } from "react";

const drinks = [
  { name: "Spanish Latte", image: "/latte.png", price: 20 },
  { name: "Cappuccino", image: "/cappuccino.png", price: 16 },
  { name: "Iced Vanilla Latte", image: "/vanilla-latte.png", price: 19 },
  { name: "Matcha Latte", image: "/matcha-latte.png", price: 22 },
];

const desserts = [
  { name: "Lotus Cheesecake", image: "/cheesecake.png", price: 22 },
  { name: "Chocolate Cookie", image: "/cookie.png", price: 10 },
  { name: "Chocolate Brownie", image: "/brownie.png", price: 16 },
  { name: "Blueberry Muffin", image: "/blueberry-muffin.png", price: 15 },
];

const steps = [
  {
    title: "Choose your drinks ☕",
    tip: "Select any drinks you want, or continue to desserts.",
  },
  {
    title: "Choose your desserts 🍰",
    tip: "Select any desserts you want. You need at least one item to review your order.",
  },
  {
    title: "Review your order 🧾",
    tip: "Change the quantity of each item, or use Previous to change your selection.",
  },
];

// ── [سيكشن 8 | أسعار الأصناف] ──

const itemPrices = {
  "Spanish Latte": 20,
  Cappuccino: 16,
  "Lotus Cheesecake": 22,
  "Chocolate Cookie": 10,
  "Iced Vanilla Latte": 19,
  "Matcha Latte": 22,
  "Chocolate Brownie": 16,
  "Blueberry Muffin": 15,
};

// ══════════════════════════════════════
// [سيكشن 13 | Custom Hook]
// حفظ المفضلة داخل Local Storage
// ══════════════════════════════════════

function useLocalStorageState(key) {
  // Lazy Initial State
  const [value, setValue] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key));

      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  const [saveError, setSaveError] = useState(false);

  // حفظ البيانات عند تغيير المفضلة
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      setSaveError(false);
    } catch {
      setSaveError(true);
    }
  }, [key, value]);

  return [value, setValue, saveError];
}

// ══════════════════════════════════════
// [سيكشن 13 | Custom Hook - useKey]
// التحكم بأزرار الكيبورد
// ══════════════════════════════════════

function useKey(key, action, enabled) {
  useEffect(() => {
    if (!enabled) return;

    function handleKey(event) {
      if (event.key === key) {
        action();
      }
    }

    document.addEventListener("keydown", handleKey);

    // Cleanup Function
    return () => {
      document.removeEventListener("keydown", handleKey);
    };
  }, [key, action, enabled]);
}

// ══════════════════════════════════════
// Main Component
// ══════════════════════════════════════

export default function App() {
  const [step, setStep] = useState(1);
  const [isOpen, setIsOpen] = useState(true);
  const [quantities, setQuantities] = useState({});
  const [notes, setNotes] = useState("");
  const [orders, setOrders] = useState([]);

  // ── [سيكشن 13 | استدعاء Custom Hook] ──

  const [favorites, setFavorites, saveError] =
    useLocalStorageState("cafe-menu-favorites");

  // ── [سيكشن 13 | إضافة وحذف المفضلة] ──

  function toggleFavorite(name) {
    setFavorites((current) =>
      current.includes(name)
        ? current.filter((item) => item !== name)
        : [...current, name]
    );
  }

  // ── [سيكشن 8 | حساب إجمالي الطلب] ──

  const selectedItems = [...drinks, ...desserts].filter(
    (item) => quantities[item.name] > 0
  );

  const total = selectedItems.reduce(
    (sum, item) =>
      sum + itemPrices[item.name] * quantities[item.name],
    0
  );

  const billKey = selectedItems
    .map((item) => `${item.name}:${quantities[item.name]}`)
    .join("|");

  const readyCount = orders.filter((order) => order.ready).length;

  const currentStep = steps[step - 1];

  const canGoNext =
    step === 1 || (step === 2 && selectedItems.length > 0);

  function handleToggleItem(name) {
    setQuantities((current) => ({
      ...current,
      [name]: current[name] > 0 ? 0 : 1,
    }));
  }

  function handleChangeQuantity(name, quantity) {
    setQuantities((current) => ({
      ...current,
      [name]: quantity,
    }));
  }

  function handleAddOrder(event) {
    event.preventDefault();

    if (selectedItems.length === 0) return;

    const newOrder = {
      id: crypto.randomUUID(),

      items: selectedItems.map((item) => ({
        name: item.name,
        quantity: quantities[item.name],
      })),

      total,
      notes: notes.trim(),
      ready: false,
    };

    setOrders((current) => [...current, newOrder]);

    setNotes("");
  }

  function handleToggleReady(id) {
    setOrders((current) =>
      current.map((order) =>
        order.id === id
          ? { ...order, ready: !order.ready }
          : order
      )
    );
  }

  return (
    <main>
      <button
        type="button"
        className="close"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
      >
        {isOpen ? "Hide steps" : "Show steps"}
      </button>

      {isOpen && (
        <section className="steps">
          <h1>Café Order Guide</h1>

          <div className="numbers">
            {steps.map(({ title }, index) => (
              <div
                key={title}
                className={index + 1 <= step ? "active" : ""}
              >
                {index + 1}
              </div>
            ))}
          </div>

          <div className="message">
            <h2>Step {step}</h2>

            <p>{currentStep.title}</p>

            {/* [سيكشن 13 | تمرير المفضلة باستخدام Props] */}

            {step < 3 && (
              <Choices
                key={step}
                items={step === 1 ? drinks : desserts}
                quantities={quantities}
                onToggle={handleToggleItem}
                favorites={favorites}
                onFavorite={toggleFavorite}
                saveError={saveError}
              />
            )}

            {/* مراجعة الطلب */}

            {step === 3 && (
              <>
                <div className="step-photos">
                  {selectedItems.map((item) => (
                    <div key={item.name}>
                      {item.image && (
                        <img
                          src={item.image}
                          alt={item.name}
                        />
                      )}

                      <p
                        style={{
                          fontSize: "13px",
                          textAlign: "center",
                        }}
                      >
                        {item.name} —{" "}
                        {itemPrices[item.name].toFixed(2)} SAR
                      </p>

                      <label>
                        Quantity{" "}

                        <select
                          aria-label={`Quantity for ${item.name}`}
                          style={{
                            width: "44px",
                            height: "36px",
                            backgroundColor: "#79476f",
                            color: "#fff",
                            border: "1px solid #79476f",
                            borderRadius: "6px",
                            fontWeight: 600,
                            textAlign: "center",
                            cursor: "pointer",
                          }}
                          value={quantities[item.name]}
                          onChange={(event) =>
                            handleChangeQuantity(
                              item.name,
                              Number(event.target.value)
                            )
                          }
                        >
                          {[1, 2, 3, 4, 5].map((quantity) => (
                            <option
                              key={quantity}
                              value={quantity}
                            >
                              {quantity}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                  ))}
                </div>

                <form
                  className="order-form"
                  onSubmit={handleAddOrder}
                >
                  <label>
                    Notes (optional)

                    <input
                      type="text"
                      value={notes}
                      onChange={(event) =>
                        setNotes(event.target.value)
                      }
                      placeholder="Less ice, please"
                    />
                  </label>

                  <button type="submit">
                    Add to order list
                  </button>
                </form>

                {/* [سيكشن 8 | تمرير إجمالي الفاتورة] */}

                <SplitBill
                  key={billKey}
                  total={total}
                />

                {orders.length > 0 && (
                  <section className="order-list">
                    <h2>Order list</h2>

                    <p>
                      {readyCount} of {orders.length} orders ready
                    </p>

                    <ul>
                      {orders.map((order) => (
                        <li key={order.id}>
                          <div>
                            <strong>
                              {order.items
                                .map(
                                  (item) =>
                                    `${item.quantity} × ${item.name}`
                                )
                                .join(" + ")}
                            </strong>

                            <p>
                              Total: {order.total.toFixed(2)} SAR
                            </p>

                            {order.notes && (
                              <div>{order.notes}</div>
                            )}

                            <p>
                              {order.ready
                                ? "Ready"
                                : "Preparing"}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              handleToggleReady(order.id)
                            }
                          >
                            {order.ready
                              ? "Mark as preparing"
                              : "Mark as ready"}
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setOrders((current) =>
                                current.filter(
                                  (item) =>
                                    item.id !== order.id
                                )
                              )
                            }
                          >
                            Remove
                          </button>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </>
            )}

            <button
              type="button"
              onClick={() => window.alert(currentStep.tip)}
            >
              Learn how
            </button>
          </div>

          <div className="buttons">
            <button
              type="button"
              disabled={step === 1}
              onClick={() => setStep(step - 1)}
            >
              ← Previous
            </button>

            <button
              type="button"
              disabled={!canGoNext}
              onClick={() => setStep(step + 1)}
            >
              Next →
            </button>
          </div>
        </section>
      )}
    </main>
  );
}

// ══════════════════════════════════════
// [سيكشن 13 | البحث والمفضلة]
// ══════════════════════════════════════

function Choices({
  items,
  quantities,
  onToggle,
  favorites,
  onFavorite,
  saveError,
}) {
  // [سيكشن 13 | useState]

  const [query, setQuery] = useState("");

  const [onlyFavorites, setOnlyFavorites] =
    useState(false);

  // [سيكشن 13 | useRef]

  const searchRef = useRef(null);

  // وضع المؤشر داخل مربع البحث تلقائياً

  useEffect(() => {
    searchRef.current?.focus({
      preventScroll: true,
    });
  }, []);

  // [سيكشن 13 | البحث باستخدام filter]

  const term = query.trim().toLowerCase();

  const source =
    term || onlyFavorites
      ? [...drinks, ...desserts]
      : items;

  const visibleItems = source.filter(
    ({ name }) =>
      name.toLowerCase().includes(term) &&
      (!onlyFavorites || favorites.includes(name))
  );

  return (
    <>
      {/* [سيكشن 13 | تصميم مربع البحث] */}

      <div
        style={{
          display: "flex",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "10px",
          marginBottom: "20px",
        }}
      >
        <input
          ref={searchRef}
          type="search"
          aria-label="Search all drinks and desserts"
          placeholder="Search for drinks or desserts..."
          value={query}
          onChange={(event) =>
            setQuery(event.target.value)
          }
          style={{
            flex: "1 1 210px",
            minWidth: 0,
            padding: "12px 15px",
            borderRadius: "20px",
            border: "1px solid #c9a8c3",
            backgroundColor: "#fff",
            color: "#79476f",
            fontSize: "14px",
            outlineColor: "#79476f",
          }}
        />

        {/* [سيكشن 13 | زر عرض المفضلة] */}

        <button
          type="button"
          aria-pressed={onlyFavorites}
          onClick={() => {
            setOnlyFavorites((show) => !show);
            setQuery("");
          }}
          style={{
            backgroundColor: onlyFavorites
              ? "#79476f"
              : "#f7eff6",
            color: onlyFavorites
              ? "#ffffff"
              : "#79476f",
            border: "1px solid #79476f",
            padding: "11px 16px",
            borderRadius: "20px",
            fontSize: "13px",
            fontWeight: "600",
            cursor: "pointer",
          }}
        >
          {onlyFavorites
            ? "Back to menu"
            : `♡ My Favorites (${favorites.length})`}
        </button>
      </div>

      {saveError && (
        <p role="alert">
          Favorites could not be saved on this device.
        </p>
      )}

      {/* [سيكشن 13 | نتائج البحث والمفضلة] */}

      {(term || onlyFavorites) && (
        <p
          role="status"
          style={{
            fontSize: "14px",
            color: "#79476f",
            textAlign: "center",
            marginBottom: "15px",
          }}
        >
          {visibleItems.length > 0
            ? onlyFavorites
              ? "My Favorites"
              : "Search results"
            : onlyFavorites && !term
              ? "Tap a heart to save a favorite."
              : "No matching items."}
        </p>
      )}

      <div
        className="cafe-menu-grid"
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(2, minmax(0, 1fr))",
          gap: "14px",
        }}
      >
        {visibleItems.map((item) => {
          const isSelected =
            quantities[item.name] > 0;

          // [سيكشن 13 | التحقق من المفضلة]

          const liked = favorites.includes(item.name);

          return (
            <div
              key={item.name}
              style={{
                position: "relative",
              }}
            >
              {/* [سيكشن 13 | زر القلب] */}

              <button
                type="button"
                aria-label={`Favorite ${item.name}`}
                aria-pressed={liked}
                onClick={() => onFavorite(item.name)}
                style={{
                  position: "absolute",
                  top: "8px",
                  right: "8px",
                  zIndex: 1,
                  backgroundColor: "#ffffff",
                  color: liked
                    ? "#c21843"
                    : "#79476f",
                  width: "38px",
                  height: "38px",
                  borderRadius: "50%",
                  border: "none",
                  padding: 0,
                  display: "grid",
                  placeItems: "center",
                  fontSize: "25px",
                  cursor: "pointer",
                  boxShadow:
                    "0 2px 8px rgba(0,0,0,0.15)",
                  transition: "all 0.3s ease",
                }}
              >
                {liked ? "♥" : "♡"}
              </button>

              {item.image && (
                <img
                  src={item.image}
                  alt={item.name}
                  style={{
                    display: "block",
                    width: "100%",
                    height: "130px",
                    objectFit: "cover",
                    borderRadius: "10px",
                  }}
                />
              )}

              <p style={{ flex: "0 0 auto" }}>
                <button
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onToggle(item.name)}
                >
                  <span>
                    {isSelected ? "✓ " : ""}
                    {item.name}
                  </span>

                  <span className="choice-price">
                    {itemPrices[item.name].toFixed(2)} SAR
                  </span>
                </button>
              </p>

              {/* [سيكشن 12 | تفاصيل الصنف] */}

              <MenuItemDetails name={item.name} />
            </div>
          );
        })}
      </div>
    </>
  );
}

// ══════════════════════════════════════
// [سيكشن 12 | تفاصيل الأصناف]
// ══════════════════════════════════════

function MenuItemDetails({ name }) {
  const [isOpen, setIsOpen] = useState(false);

  const [details, setDetails] = useState(null);

  const [error, setError] = useState("");

  // ── [سيكشن 13 | إغلاق التفاصيل بزر Escape] ──

  useKey(
    "Escape",
    () => setIsOpen(false),
    isOpen
  );

  // ── [سيكشن 12 | useEffect] ──

  useEffect(() => {
    if (!isOpen) return;

    const controller = new AbortController();

    async function loadDetails() {
      try {
        // [سيكشن 12 | Data Fetching]

        const response = await fetch(
          `${import.meta.env.BASE_URL}menu-details.json`,
          {
            signal: controller.signal,
          }
        );

        if (!response.ok) {
          throw new Error(
            "Could not load menu details."
          );
        }

        const menuDetails = await response.json();

        const itemDetails = menuDetails[name];

        if (!itemDetails) {
          throw new Error(
            "Details are unavailable for this item."
          );
        }

        if (!controller.signal.aborted) {
          setDetails(itemDetails);
        }
      } catch {
        // [سيكشن 12 | Error Handling]

        if (!controller.signal.aborted) {
          setError(
            "Could not load details for this item."
          );
        }
      }
    }

    loadDetails();

    // [سيكشن 12 | Cleanup Function]

    return () => controller.abort();
  }, [isOpen, name]);

  function toggleDetails() {
    setDetails(null);

    setError("");

    setIsOpen((open) => !open);
  }

  return (
    <>
      <button
        type="button"
        onClick={toggleDetails}
        aria-expanded={isOpen}
        aria-label={`${
          isOpen ? "Hide" : "View"
        } details for ${name}`}
      >
        {isOpen ? "Hide Details" : "View Details"}
      </button>

      {/* [سيكشن 12 | Loading] */}

      {isOpen && !details && !error && (
        <p role="status">Loading...</p>
      )}

      {/* [سيكشن 12 | Error] */}

      {isOpen && error && (
        <p role="alert">{error}</p>
      )}

      {/* [سيكشن 12 | Conditional Rendering] */}

      {isOpen && details && (
        <ul
          style={{
            margin: "8px 0 0",
            padding: "10px",
            listStyle: "none",
            backgroundColor: "#f7eff6",
            borderRadius: "10px",
            textAlign: "left",
            fontSize: "13px",
            lineHeight: 1.5,
          }}
        >
          <li>
            Ingredients:{" "}
            {details.ingredients.join(", ")}
          </li>

          {details.milkOptions && (
            <li>
              Milk options:{" "}
              {details.milkOptions.join(", ")}
            </li>
          )}

          {details.servingOptions && (
            <li>
              Served:{" "}
              {details.servingOptions.join(" or ")}
            </li>
          )}

          {details.sweetnessOptions && (
            <li>
              Sweetness:{" "}
              {details.sweetnessOptions.join(" or ")}
            </li>
          )}

          {details.addOns && (
            <li>
              Add-ons: {details.addOns.join(", ")}
            </li>
          )}

          {details.description && (
            <li>{details.description}</li>
          )}
        </ul>
      )}
    </>
  );
}

// ══════════════════════════════════════
// [سيكشن 8 | Split Bill]
// ══════════════════════════════════════

function SplitBill({ total }) {
  const [isOpen, setIsOpen] = useState(false);

  const [friends, setFriends] = useState([
    "Sara",
    "Noura",
  ]);

  const [newFriend, setNewFriend] = useState("");

  const [selectedFriend, setSelectedFriend] =
    useState("");

  const [yourShare, setYourShare] = useState("");

  const [paidBy, setPaidBy] = useState("you");

  const [result, setResult] = useState("");

  // [سيكشن 8 | إضافة صديق]

  function handleAddFriend(event) {
    event.preventDefault();

    const name = newFriend.trim();

    if (!name) return;

    const existingFriend = friends.find(
      (friend) =>
        friend.toLowerCase() === name.toLowerCase()
    );

    if (!existingFriend) {
      setFriends((currentFriends) => [
        ...currentFriends,
        name,
      ]);
    }

    setSelectedFriend(existingFriend || name);

    setNewFriend("");

    setResult("");
  }

  // [سيكشن 8 | تقسيم الفاتورة]

  function handleSplitBill(event) {
    event.preventDefault();

    const share = Number(yourShare);

    if (
      !selectedFriend ||
      yourShare === "" ||
      !Number.isFinite(share)
    )
      return;

    if (share < 0 || share > total) return;

    const totalHalalas = Math.round(total * 100);

    const yourShareHalalas = Math.round(
      share * 100
    );

    const friendShareHalalas =
      totalHalalas - yourShareHalalas;

    const amountOwed =
      paidBy === "you"
        ? friendShareHalalas
        : yourShareHalalas;

    if (amountOwed === 0) {
      setResult("No payment needed.");
      return;
    }

    const amount = `${(
      amountOwed / 100
    ).toFixed(2)} SAR`;

    setResult(
      paidBy === "you"
        ? `${selectedFriend} owes you ${amount}.`
        : `You owe ${selectedFriend} ${amount}.`
    );
  }

  return (
    <section
      style={{
        marginBottom: "16px",
      }}
    >
      <p>
        <strong>
          Order total: {total.toFixed(2)} SAR
        </strong>
      </p>

      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
      >
        {isOpen ? "Hide bill split" : "Split Bill"}
      </button>

      {/* [سيكشن 8 | Conditional Rendering] */}

      {isOpen && (
        <>
          {/* إضافة صديق */}

          <form
            className="order-form"
            onSubmit={handleAddFriend}
          >
            <label>
              New friend

              <input
                type="text"
                value={newFriend}
                onChange={(event) =>
                  setNewFriend(event.target.value)
                }
                placeholder="Friend's name"
                required
              />
            </label>

            <button type="submit">
              Add friend
            </button>
          </form>

          {/* نموذج تقسيم الفاتورة */}

          <form
            className="order-form"
            onSubmit={handleSplitBill}
          >
            <label>
              Choose a friend

              <select
                value={selectedFriend}
                onChange={(event) => {
                  setSelectedFriend(event.target.value);
                  setResult("");
                }}
                required
              >
                <option value="">
                  Select a friend
                </option>

                {friends.map((friend) => (
                  <option
                    key={friend}
                    value={friend}
                  >
                    {friend}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Your share (SAR)

              <input
                type="number"
                min="0"
                max={total}
                step="0.01"
                value={yourShare}
                onChange={(event) => {
                  setYourShare(event.target.value);
                  setResult("");
                }}
                required
              />
            </label>

            <label>
              Who paid the full bill?

              <select
                value={paidBy}
                onChange={(event) => {
                  setPaidBy(event.target.value);
                  setResult("");
                }}
                required
              >
                <option value="you">
                  I paid
                </option>

                <option value="friend">
                  My friend paid
                </option>
              </select>
            </label>

            <button type="submit">
              Calculate split
            </button>
          </form>

          <p role="status">{result}</p>
        </>
      )}
    </section>
  );
}