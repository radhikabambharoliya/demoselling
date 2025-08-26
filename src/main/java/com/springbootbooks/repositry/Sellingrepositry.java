package com.springbootbooks.repositry;

import org.springframework.data.jpa.repository.JpaRepository;
import com.springbootbooks.entity.Books;

public interface Sellingrepositry extends JpaRepository<Books,Integer>{

}
