package com.springbootbooks.controller;

import java.util.HashMap;
import java.util.Map;

import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseBody;
import com.razorpay.*;
import com.springbootbooks.entity.Books;
import com.springbootbooks.repositry.Sellingrepositry;
@Controller
public class Sellingcontroller {

	@Autowired
	Sellingrepositry sr;
	
	@GetMapping("/home")
	public String home() {
		return "index";
	}
	
	@PostMapping("/home/create_order")
	@ResponseBody
	public String createorder(@RequestBody Map<String,Object> data) throws Exception {
//		System.out.println("something happen");
		System.out.println(data);
		
		String amountStr = data.get("amount").toString().replaceAll("[^0-9.]", "");
	    Double amt = Double.parseDouble(amountStr);
		
		var client = new RazorpayClient("rzp_test_R9T8RmakvWjomW", "3S4KnKQxZUCKucvfvsoy0ejx");

		
		JSONObject ob = new JSONObject(); 
		ob.put("amount", amt * 100); 
		ob.put("currency", "INR"); 
		ob.put("receipt", "txn_123456"); 
		
		//creating a order means oder pass in razorpay account 
		Order order = client.Orders.create(ob); 
		System.out.println("orders:"+ order);
		
	    return order.toString();
	}
	@PostMapping("/home/save_payment")
	@ResponseBody
	public String savePayment(@RequestBody Map<String, Object> data) {
	    System.out.println("Saving payment...");
	    System.out.println(data);

	    // Example: Extract details
	    String paymentId = data.get("razorpay_payment_id").toString();
	    String orderId = data.get("razorpay_order_id").toString();
	    String signature = data.get("razorpay_signature").toString();
	    String name = data.get("name").toString();
	    String email = data.get("email").toString();
	    String address = data.get("address").toString();
	    Double amount = Double.parseDouble(data.get("amount").toString());

	    Books bk = new Books();
	   bk.setPayid(paymentId);
	   bk.setOrderid(orderId);
	   bk.setSignature(signature);
	   bk.setName(name);
	   bk.setEmail(email);
	   bk.setAddress(address);
	   bk.setAmount(amount);
	   sr.save(bk);

	    return "Payment stored successfully";
	}

	@GetMapping("/home/success")
	public String successPage() {
	    return "success";  // Looks for success.jsp (if JSP) or success.html (if Thymeleaf)
	}

	

}
