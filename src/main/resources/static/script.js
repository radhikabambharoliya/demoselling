const books = [
  { id:1, title:"The Art of Clean Code", author:"Robert C. Martin", price:29.99, image:"https://via.placeholder.com/200x300/4F46E5/FFFFFF?text=Clean+Code", description:"A guide to writing clean code." },
  { id:2, title:"Spring Boot in Action", author:"Craig Walls", price:34.99, image:"https://via.placeholder.com/200x300/10B981/FFFFFF?text=Spring+Boot", description:"Master Spring Boot development." },
  { id:3, title:"JavaScript: The Good Parts", author:"Douglas Crockford", price:24.99, image:"https://via.placeholder.com/200x300/F59E0B/FFFFFF?text=JavaScript", description:"Elegant subset of JavaScript." }
];

let cart = [];

document.addEventListener("DOMContentLoaded", () => {
  renderBooks();
  updateCartUI();
});

function renderBooks() {
  const grid = document.getElementById("books-grid");
  grid.innerHTML = books.map(b => `
    <div class="book-card bg-white rounded-xl shadow-lg overflow-hidden">
      <img src="${b.image}" alt="${b.title}" class="w-full h-64 object-cover">
      <div class="p-6">
        <h4 class="text-xl font-bold">${b.title}</h4>
        <p class="text-gray-600">by ${b.author}</p>
        <p class="text-sm text-gray-500 mb-4">${b.description}</p>
        <div class="flex justify-between items-center">
          <span class="text-xl font-bold text-indigo-600">$${b.price}</span>
          <button onclick="addToCart(${b.id})" class="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg">Add</button>
        </div>
      </div>
    </div>
  `).join("");
}

function addToCart(id) {
  const book = books.find(b => b.id === id);
  const item = cart.find(i => i.id === id);
  item ? item.quantity++ : cart.push({...book, quantity:1});
  updateCartUI();
}

function updateCartUI() {
  document.getElementById("cart-count").textContent = cart.reduce((s,i)=>s+i.quantity,0);
  document.getElementById("cart-total").textContent = "$"+cart.reduce((s,i)=>s+i.price*i.quantity,0).toFixed(2);
  document.getElementById("cart-total-checkout").textContent = "$"+cart.reduce((s,i)=>s+i.price*i.quantity,0).toFixed(2);

  const items = document.getElementById("cart-items");
  if(cart.length===0){
    items.innerHTML = '<p class="text-gray-500 text-center py-8">Your cart is empty</p>';
    document.getElementById("checkout-btn").disabled = true;
    return;
  }
  document.getElementById("checkout-btn").disabled = false;
  items.innerHTML = cart.map(i=>`
    <div class="flex items-center space-x-4 py-4 border-b">
      <img src="${i.image}" class="w-16 h-20 object-cover rounded">
      <div class="flex-1">
        <h5 class="font-semibold">${i.title}</h5>
        <p class="text-sm text-gray-600">${i.author}</p>
        <p class="text-indigo-600 font-bold">$${i.price}</p>
      </div>
      <div class="flex items-center space-x-2">
        <button onclick="changeQty(${i.id},-1)" class="w-8 h-8 bg-gray-200 rounded-full">-</button>
        <span>${i.quantity}</span>
        <button onclick="changeQty(${i.id},1)" class="w-8 h-8 bg-gray-200 rounded-full">+</button>
      </div>
      <button onclick="removeItem(${i.id})" class="text-red-500">🗑</button>
    </div>
  `).join("");
}

function changeQty(id,delta){
  const item=cart.find(i=>i.id===id);
  if(!item) return;
  item.quantity+=delta;
  if(item.quantity<=0) removeItem(id);
  updateCartUI();
}

function removeItem(id){
  cart=cart.filter(i=>i.id!==id);
  updateCartUI();
}

function toggleCart(){
  document.getElementById("cart-sidebar").classList.toggle("open");
  document.getElementById("cart-overlay").classList.toggle("hidden");
}

function scrollToBooks(){ document.getElementById("books-section").scrollIntoView({behavior:"smooth"}); }
function proceedToCheckout(){ document.getElementById("checkout-modal").classList.remove("hidden"); }
function closeCheckout(){ document.getElementById("checkout-modal").classList.add("hidden"); }
function closeSuccess(){ document.getElementById("success-modal").classList.add("hidden"); cart=[]; updateCartUI(); toggleCart(); }

const payment = () =>{
	
	let amount= document.querySelector("#cart-total-checkout").textContent;
	console.log("payemnt started " + amount);
	
	//we will use ajax to create order
	$.ajax({
	    url: "/home/create_order",   // Your Spring Boot endpoint
	    data: JSON.stringify({amount: amount,info:"order_request"}), 
	    contentType: "application/json",   
	    type: "POST",
	    dataType: "json",
	    success: function(response) {
	        console.log("Order created:", response);
			if(response.status== "created"){
				//open payment form
				let option ={
					key:"rzp_test_R9T8RmakvWjomW",
					amount:response.amount,
					currency:"INR",
					name:"Book purse price",
					description:"Book Price",
					image:"C:\Users\BAPS\Downloads\Book.jpg",
					order_id:response.id,
					handler:function(response){
						console.log(response.razorpay_payment_id);
						console.log(response.razorpay_order_id);
						console.log(response.razorpay_signature);
						alert("congrulations");	
						
						// Send to backend to save in DB
						   $.ajax({
						       url: "/home/save_payment",
						       type: "POST",
						       contentType: "application/json",
						       data: JSON.stringify({
						           razorpay_payment_id: response.razorpay_payment_id,
						           razorpay_order_id: response.razorpay_order_id,
						           razorpay_signature: response.razorpay_signature,
						           name: document.querySelector('#uname').value,
						           email: document.querySelector('#email').value,
						           address: document.querySelector('#add').value,
						           amount: option.amount / 100   // convert paise back to INR
						       }),
						       success: function (res) {
						           console.log("Payment saved:", res);
						           // redirect to success page
						           window.location.href = "/home/success";
						       },
						       error: function (err) {
						           console.log("Error saving payment", err);
						       }
						   });
					}, 
					    prefill: { 
					        name: document.querySelector('#uname').value, 
					        email: document.querySelector('#email').value, 
					        contact: "" 
					    }, 
					    notes: { 
					        address: document.querySelector('#add').value,
					    }, 
					    theme: { 
							color:"#3399cc",
					    },
			        };
					let rzp = new Razorpay(option); 
					rzp.on('payment.failed', function (response){ 
					        console.log(response.error.code); 
					        console.log(response.error.description); 
					        console.log(response.error.source); 
					        console.log(response.error.step); 
					        console.log(response.error.reason); 
					        console.log(response.error.metadata.order_id); 
					        console.log(response.error.metadata.payment_id); 
							alert("OOPs! payment failed")
					}); 
				     rzp.open();
			}
	    },
	    error: function(error) {
	        alert("Something went wrong!");
	        console.log(error);
	    }
	});

}
