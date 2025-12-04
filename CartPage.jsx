import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getProductById } from '../data/mockData'

const CartPage = () => {
  const [cartItems, setCartItems] = useState([])
  const [promoCode, setPromoCode] = useState('')
  const [promoDiscount, setPromoDiscount] = useState(0)
  const navigate = useNavigate()

  useEffect(() => {
    // BACKEND: Get cart items. Expected endpoint: GET /api/cart
    const cart = JSON.parse(localStorage.getItem('cart') || '[]')
    const itemsWithProducts = cart.map(item => ({
      ...item,
      product: getProductById(item.productId)
    })).filter(item => item.product)
    setCartItems(itemsWithProducts)
  }, [])

  const handleQuantityChange = (index, newQuantity) => {
    if (newQuantity < 1) return
    
    // BACKEND: Update cart item quantity. Expected endpoint: PUT /api/cart/:id
    const cart = JSON.parse(localStorage.getItem('cart') || '[]')
    cart[index].quantity = newQuantity
    localStorage.setItem('cart', JSON.stringify(cart))
    
    const updatedItems = [...cartItems]
    updatedItems[index].quantity = newQuantity
    setCartItems(updatedItems)
    window.dispatchEvent(new Event('cartUpdated'))
  }

  const handleRemoveItem = (index) => {
    // BACKEND: Remove cart item. Expected endpoint: DELETE /api/cart/:id
    const cart = JSON.parse(localStorage.getItem('cart') || '[]')
    cart.splice(index, 1)
    localStorage.setItem('cart', JSON.stringify(cart))
    
    const updatedItems = cartItems.filter((_, i) => i !== index)
    setCartItems(updatedItems)
    window.dispatchEvent(new Event('cartUpdated'))
  }

  const handlePromoCode = () => {
    // BACKEND: Validate promo code. Expected endpoint: POST /api/promo/validate
    if (promoCode.toLowerCase() === 'save10') {
      setPromoDiscount(0.1) // 10% discount
      alert('Promo code applied!')
    } else {
      alert('Invalid promo code')
    }
  }

  const subtotal = cartItems.reduce((sum, item) => sum + (item.product.price * item.quantity), 0)
  const shipping = subtotal > 100 ? 0 : 10
  const discount = subtotal * promoDiscount
  const total = subtotal + shipping - discount

  if (cartItems.length === 0) {
    return (
      <div className="pt-32 pb-16">
        <div className="container mx-auto px-4 text-center py-16">
          <h2 className="text-3xl font-bold mb-4">Shopping Cart</h2>
          <p className="text-gray-600 mb-8">Your cart is empty</p>
          <Link
            to="/plp"
            className="bg-black text-white px-8 py-3 rounded font-semibold hover:bg-gray-800 transition inline-block"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="pt-32 pb-16">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl font-bold mb-8">Shopping Cart</h2>
        
        <div className="grid grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="col-span-2 space-y-4">
            {cartItems.map((item, index) => {
              const product = item.product
              const colorImage = product.colors.find(c => c.name === item.color) || product.colors[0]
              
              return (
                <div key={index} className="flex gap-4 border-b pb-4">
                  <Link to={`/pdp?productId=${product.id}`}>
                    <img
                      src={colorImage.image}
                      alt={product.name}
                      className="w-32 h-32 object-cover rounded"
                    />
                  </Link>
                  
                  <div className="flex-grow">
                    <Link to={`/pdp?productId=${product.id}`}>
                      <h3 className="font-semibold text-lg">{product.name}</h3>
                    </Link>
                    <p className="text-gray-600 text-sm capitalize">{product.subcategory}</p>
                    <p className="text-sm">Size: {item.size}</p>
                    <p className="text-sm capitalize">Color: {item.color}</p>
                    <p className="font-bold text-lg mt-2">${product.price}</p>
                    
                    <div className="flex items-center gap-4 mt-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleQuantityChange(index, item.quantity - 1)}
                          className="w-8 h-8 border border-gray-300 rounded flex items-center justify-center hover:bg-gray-100"
                        >
                          -
                        </button>
                        <span className="w-8 text-center">{item.quantity}</span>
                        <button
                          onClick={() => handleQuantityChange(index, item.quantity + 1)}
                          className="w-8 h-8 border border-gray-300 rounded flex items-center justify-center hover:bg-gray-100"
                        >
                          +
                        </button>
                      </div>
                      
                      <button
                        onClick={() => handleRemoveItem(index)}
                        className="text-red-500 hover:text-red-700 text-sm"
                      >
                        <i className="fas fa-trash"></i> Remove
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Summary */}
          <div className="bg-gray-50 p-6 rounded-lg h-fit">
            <h3 className="text-xl font-bold mb-4">Order Summary</h3>
            
            {/* Promo Code */}
            <div className="mb-4">
              <label className="block text-sm font-semibold mb-2">Promo Code</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  placeholder="Enter code"
                  className="flex-1 border border-gray-300 rounded px-3 py-2 text-sm"
                />
                <button
                  onClick={handlePromoCode}
                  className="bg-gray-200 text-black px-4 py-2 rounded text-sm font-semibold hover:bg-gray-300 transition"
                >
                  Apply
                </button>
              </div>
            </div>

            {/* BACKEND: Calculate totals. Expected endpoint: GET /api/cart/totals */}
            <div className="space-y-2 mb-4">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</span>
              </div>
              {promoDiscount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>-${discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-lg pt-2 border-t">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={() => {
                navigate('/checkout')
              }}
              className="w-full bg-black text-white px-6 py-3 rounded font-semibold hover:bg-gray-800 transition"
            >
              Checkout
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CartPage
/*

В разделе корзины когда пользователь нажмет кнопку "Checkout" , мы перейдем на страницу оплаты,
Страница должна быть разделена на две основные колонки:
Левая часть страницы должна быть реализована как многошаговая форма 
Шаг 1 Delivery Options
Шаг 2 Payment
Шаг 3 Order review
Начальное состояние: Отображается только блок Delivery Options (Шаг 1). Блоки Payment и Order Review свернуты.
Заголовок "Checkout" снизу булет секция Delivery Options снизу с двумя переключателями "До дома" и "Отделение Казпочты".

До дома - если у пользователя есть адресс, то "Shipping Address" будет предзаполнен(Имя, Фамилия, область, город, улица, дом,квартира, почта, номер телефона) "Edit" сверху в правом углу для редактирования, 
Снизу в правом углу "Shippping Address" будет "add new address" если пользователь нажмет "add new address", то должно выйти поля для заполнение(Имя, Фамилия, область, город, улица, дом,квартира, почта, номер телефона)

отделение Казпочты - если у пользователя есть адресс, то  "Shipping Address" будет предзаполнен(Имя, Фамилия, область, город, улица, дом,квартира, почта, номер телефона, почтовый индекс города 6 значный код)
Снизу в правом углу "Shippping Address" будет "add new address" если пользователь нажмет "add new address", то должно выйти поля для заполнение(Имя, Фамилия, область, город, улица, дом,квартира, почта, номер телефона, почтовый индекс города 6 значный код)

4. **Секция "Shipping Speed"**:
   - "Free Shipping"
   - "Arrives by Mon, Dec 8"
   Ускоренная доставка ($15) - прибывает быстрее
   - "Arrives by Mon, Dec 5"
  Экспресс доставка ($25) - прибывает максимально быстро
  - "Arrives by Mon, Dec 2"
Кнопка "Continue to Payment" становится активной только после того, как пользователь:
Выбрал опцию "До дома" (или Отделение Казпочты).
Выбран Адрес доставки (Shipping Address).
Выбрана Скорость доставки (Shipping Speed).
После того как всё будет выполнено кнопка "Continue to Payment" будет активна
Переход: При нажатии на активную кнопку "Continue to Payment":
Блок Delivery Options должен отобразить сводку выбранных данных (адрес и скорость доставки).

Блок Payment должен развернуться и стать активным шагом. Текст кнопки внизу должен измениться на "Place Order" (Неактивен).

Promo Code:
Текст с вопросом: "Do you have a promo code?"
При нажатии на него должно развернуться поле ввода справа кнопка Apply.


payment method:
debit card
Google pay

При выборе Credit or Debit Card должен отображаться блок Add Card с полями ввода.
Add Card (Добавить карту):

Поля ввода для Card Number, MM/YY и CVV.
Флажок: "Save credit card for later use" .
Ссылка: "Where is my CVV?",  при нажатий выйдет одно фото в котором будет показано где это находится .

Кнопка "Place Order" становится активной, когда:
Выбран способ оплаты (например, Credit or Debit Card).
Все обязательные поля для выбранного способа оплаты заполнены корректно (например, номер карты, срок действия, CVV).

Правая колонка:

In Your Bag / Edit: Раздел с возможностью редактирования корзины.

Детализация стоимости:

Shipping (Доставка) - $0.00 (должна меняться в зависимости от выбранной скорости доставки)
Promocode - $0.00 (должна меняться в зависимости от написанного промокода)
Total (Итого) - $458.07 (должна быть рассчитана: Shipping + Promocode)

Список товаров (Product List):
Отображение расчетной даты прибытия "Arrives by Mon, Dec 8"(должна меняться в зависимости от выбранной скорости доставки).
Отображение каждого товара: название, цена, изображение, цвет, размер и количество (Qty: 1).


Также нужно сделать если статус заказа доставлен, пользоваетль может оставить отзыв на товары которые он заказывал, пользователь может загрузить фото обуви,
написать обратную связь и поставить звездочки(1-5) и отзыв будет помещен на страницу обуви, который пользователь заказал.
*/
