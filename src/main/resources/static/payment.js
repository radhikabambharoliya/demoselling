/*document.getElementById("checkout-form").addEventListener("submit", e=>{
  e.preventDefault();
  document.getElementById("order-id").textContent = "ORD"+Date.now();
  closeCheckout();
  document.getElementById("success-modal").classList.remove("hidden");
});*/
const payment = () => {

    let amount = document.querySelector("#cart-total-checkout").textContent;
    console.log("payemnt started " + amount);

    //we will use ajax to create order
    $.ajax({
        url: "/home/create_order", // Your Spring Boot endpoint
        data: JSON.stringify({ amount: amount, info: "order_request" }),
        contentType: "application/json",
        type: "POST",
        dataType: "json",
        success: function(response) {
            console.log("Order created:", response);
            if (response.status == "created") {
                //open payment form
                let option = {
                    key: "rzp_test_R9T8RmakvWjomW",
                    amount: response.amount,
                    currency: "INR",
                    name: "Book purse price",
                    description: "Book Price",
                    image: "C:\Users\BAPS\Downloads\Book.jpg",
                    order_id: response.id,
                    handler: function(response) {
                        console.log(response.razorpay_payment_id);
                        console.log(response.razorpay_order_id);
                        console.log(response.log(razorpay_signature),
                            console.log("payment sucessfull"));

                    }
                };
            }
        },
        error: function(error) {
            alert("Something went wrong!");
            console.log(error);
        }
    });

};
