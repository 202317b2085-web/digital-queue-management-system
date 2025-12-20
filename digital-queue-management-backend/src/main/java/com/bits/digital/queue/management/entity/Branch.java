package com.bits.digital.queue.management.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name="BRANCHES")
@Data
public class Branch {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;
  @Column(name="NAME")
  private String name;
  @Column(name="ADDRESS")
  private String address;
  @Column(name="CAPACITY")
  private Integer capacity;
}