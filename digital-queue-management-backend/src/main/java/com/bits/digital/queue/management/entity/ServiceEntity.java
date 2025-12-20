package com.bits.digital.queue.management.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name="SERVICES")
@Data
public class ServiceEntity {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;
  @Column(name="CODE", unique=true)
  private String code;
  @Column(name="NAME")
  private String name;
  @Column(name="DESCRIPTION")
  private String description;
}

