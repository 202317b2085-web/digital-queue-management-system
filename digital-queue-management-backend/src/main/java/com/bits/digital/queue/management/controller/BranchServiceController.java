package com.bits.digital.queue.management.controller;

import com.bits.digital.queue.management.entity.Branch;
import com.bits.digital.queue.management.entity.ServiceEntity;
import com.bits.digital.queue.management.repository.BranchRepository;
import com.bits.digital.queue.management.repository.ServiceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:3000")
public class BranchServiceController {

    @Autowired
    private BranchRepository branchRepository;

    @Autowired
    private ServiceRepository serviceRepository;

    @GetMapping("/branches")
    public List<Branch> getAllBranches() {
        System.out.println("============ GET ALL BRANCHES INVOKED ============");
        try {
            List<Branch> branches = branchRepository.findAll();
            System.out.println("Successfully retrieved " + branches.size() + " branches from database");
            for (Branch b : branches) {
                System.out.println("  - Branch ID: " + b.getId() + ", Name: " + b.getName() + ", Address: " + b.getAddress() + ", Capacity: " + b.getCapacity());
            }
            System.out.println("================================================");
            return branches;
        } catch (Exception ex) {
            System.out.println("ERROR retrieving branches: " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("================================================");
            throw ex;
        }
    }

    @GetMapping("/services")
    public List<ServiceEntity> getAllServices() {
        System.out.println("============ GET ALL SERVICES INVOKED ============");
        try {
            List<ServiceEntity> services = serviceRepository.findAll();
            System.out.println("Successfully retrieved " + services.size() + " services from database");
            for (ServiceEntity s : services) {
                System.out.println("  - Service ID: " + s.getId() + ", Code: " + s.getCode() + ", Name: " + s.getName() + ", Description: " + s.getDescription());
            }
            System.out.println("================================================");
            return services;
        } catch (Exception ex) {
            System.out.println("ERROR retrieving services: " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("================================================");
            throw ex;
        }
    }

    @GetMapping("/branches/{id}")
    public ResponseEntity<?> getBranchById(@PathVariable("id") Long id) {
        System.out.println("============ GET BRANCH BY ID INVOKED ============");
        System.out.println("Received request to get branch with ID: " + id);
        Map<String, Object> response = new HashMap<>();
        
        try {
            Branch branch = branchRepository.findById(id)
                    .orElseThrow(() -> new IllegalArgumentException("Branch not found with ID: " + id));
            System.out.println("Successfully retrieved branch:");
            System.out.println("  - Branch ID: " + branch.getId() + ", Name: " + branch.getName() + 
                    ", Address: " + branch.getAddress() + ", Capacity: " + branch.getCapacity());
            System.out.println("==================================================");
            return ResponseEntity.ok(branch);
        } catch (IllegalArgumentException ex) {
            System.out.println("ERROR: Branch not found: " + ex.getMessage());
            System.out.println("==================================================");
            response.put("success", false);
            response.put("error", "Branch not found");
            response.put("message", ex.getMessage());
            response.put("branchId", id);
            return ResponseEntity.status(404).body(response);
        } catch (Exception ex) {
            System.out.println("ERROR retrieving branch: " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("==================================================");
            response.put("success", false);
            response.put("error", "Error retrieving branch");
            response.put("message", ex.getMessage());
            response.put("branchId", id);
            return ResponseEntity.status(500).body(response);
        }
    }

    @PostMapping("/branches")
    public Branch createBranch(@RequestBody Branch branch) {
        System.out.println("============ CREATE BRANCH INVOKED ============");
        System.out.println("Received branch creation request:");
        System.out.println("  Name: " + branch.getName());
        System.out.println("  Address: " + branch.getAddress());
        System.out.println("  Capacity: " + branch.getCapacity());
        try {
            System.out.println("Saving branch to database...");
            Branch savedBranch = branchRepository.save(branch);
            System.out.println("Branch saved successfully with ID: " + savedBranch.getId());
            System.out.println("============================================");
            return savedBranch;
        } catch (Exception ex) {
            System.out.println("ERROR creating branch: " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("============================================");
            throw ex;
        }
    }

    @PutMapping("/branches/{id}")
    public ResponseEntity<?> updateBranch(@PathVariable("id") Long id, @RequestBody Branch branchDetails) {
        System.out.println("============ UPDATE BRANCH INVOKED ============");
        System.out.println("Received request to update branch with ID: " + id);
        System.out.println("Updated values:");
        System.out.println("  Name: " + branchDetails.getName());
        System.out.println("  Address: " + branchDetails.getAddress());
        System.out.println("  Capacity: " + branchDetails.getCapacity());
        Map<String, Object> response = new HashMap<>();
        
        try {
            Branch branch = branchRepository.findById(id)
                    .orElseThrow(() -> new IllegalArgumentException("Branch not found with ID: " + id));
            
            if (branchDetails.getName() != null) {
                branch.setName(branchDetails.getName());
            }
            if (branchDetails.getAddress() != null) {
                branch.setAddress(branchDetails.getAddress());
            }
            if (branchDetails.getCapacity() != null) {
                branch.setCapacity(branchDetails.getCapacity());
            }
            
            System.out.println("Updating branch in database...");
            Branch updatedBranch = branchRepository.save(branch);
            System.out.println("Branch updated successfully with ID: " + updatedBranch.getId());
            System.out.println("==========================================");
            return ResponseEntity.ok(updatedBranch);
        } catch (IllegalArgumentException ex) {
            System.out.println("ERROR: Branch not found: " + ex.getMessage());
            System.out.println("==========================================");
            response.put("success", false);
            response.put("error", "Branch not found");
            response.put("message", ex.getMessage());
            response.put("branchId", id);
            return ResponseEntity.status(404).body(response);
        } catch (Exception ex) {
            System.out.println("ERROR updating branch: " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("==========================================");
            response.put("success", false);
            response.put("error", "Error updating branch");
            response.put("message", ex.getMessage());
            response.put("branchId", id);
            return ResponseEntity.status(500).body(response);
        }
    }

    @DeleteMapping("/branches/{id}")
    public ResponseEntity<?> deleteBranch(@PathVariable("id") Long id) {
        System.out.println("============ DELETE BRANCH INVOKED ============");
        System.out.println("Received request to delete branch with ID: " + id);
        Map<String, Object> response = new HashMap<>();
        
        try {
            Branch branch = branchRepository.findById(id)
                    .orElseThrow(() -> new IllegalArgumentException("Branch not found with ID: " + id));
            
            branchRepository.deleteById(id);
            System.out.println("Branch with ID: " + id + " deleted successfully");
            System.out.println("===========================================");
            
            response.put("success", true);
            response.put("message", "Branch deleted successfully");
            response.put("branchId", id);
            return ResponseEntity.ok(response);
            
        } catch (DataIntegrityViolationException ex) {
            System.out.println("ERROR: Cannot delete branch - has associated tokens: " + ex.getMessage());
            System.out.println("===========================================");
            
            response.put("success", false);
            response.put("error", "Cannot delete branch");
            response.put("message", "This branch has associated tokens and cannot be deleted. Please delete all tokens for this branch first.");
            response.put("branchId", id);
            return ResponseEntity.status(409).body(response);  // 409 Conflict
            
        } catch (IllegalArgumentException ex) {
            System.out.println("ERROR: Branch not found: " + ex.getMessage());
            System.out.println("===========================================");
            
            response.put("success", false);
            response.put("error", "Branch not found");
            response.put("message", ex.getMessage());
            response.put("branchId", id);
            return ResponseEntity.status(404).body(response);  // 404 Not Found
            
        } catch (Exception ex) {
            System.out.println("ERROR deleting branch: " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("===========================================");
            
            response.put("success", false);
            response.put("error", "Error deleting branch");
            response.put("message", ex.getMessage());
            response.put("branchId", id);
            return ResponseEntity.status(500).body(response);  // 500 Internal Server Error
        }
    }

    @GetMapping("/services/code/{code}")
    public ResponseEntity<?> getServiceByCode(@PathVariable("code") String code) {
        System.out.println("============ GET SERVICE BY CODE INVOKED ============");
        System.out.println("Received request to get service with code: " + code);
        Map<String, Object> response = new HashMap<>();
        
        try {
            ServiceEntity service = serviceRepository.findByCode(code)
                    .orElseThrow(() -> new IllegalArgumentException("Service not found with code: " + code));
            System.out.println("Successfully retrieved service:");
            System.out.println("  - Service ID: " + service.getId() + ", Code: " + service.getCode() + 
                    ", Name: " + service.getName() + ", Description: " + service.getDescription());
            System.out.println("==================================================");
            return ResponseEntity.ok(service);
        } catch (IllegalArgumentException ex) {
            System.out.println("ERROR: Service not found: " + ex.getMessage());
            System.out.println("==================================================");
            response.put("success", false);
            response.put("error", "Service not found");
            response.put("message", ex.getMessage());
            return ResponseEntity.status(404).body(response);
        } catch (Exception ex) {
            System.out.println("ERROR retrieving service: " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("==================================================");
            response.put("success", false);
            response.put("error", "Error retrieving service");
            response.put("message", ex.getMessage());
            return ResponseEntity.status(500).body(response);
        }
    }

    @GetMapping("/services/{id}")
    public ResponseEntity<?> getServiceById(@PathVariable("id") Long id) {
        System.out.println("============ GET SERVICE BY ID INVOKED ============");
        System.out.println("Received request to get service with ID: " + id);
        Map<String, Object> response = new HashMap<>();
        
        try {
            ServiceEntity service = serviceRepository.findById(id)
                    .orElseThrow(() -> new IllegalArgumentException("Service not found with ID: " + id));
            System.out.println("Successfully retrieved service:");
            System.out.println("  - Service ID: " + service.getId() + ", Code: " + service.getCode() + 
                    ", Name: " + service.getName() + ", Description: " + service.getDescription());
            System.out.println("==================================================");
            return ResponseEntity.ok(service);
        } catch (IllegalArgumentException ex) {
            System.out.println("ERROR: Service not found: " + ex.getMessage());
            System.out.println("==================================================");
            response.put("success", false);
            response.put("error", "Service not found");
            response.put("message", ex.getMessage());
            return ResponseEntity.status(404).body(response);
        } catch (Exception ex) {
            System.out.println("ERROR retrieving service: " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("==================================================");
            response.put("success", false);
            response.put("error", "Error retrieving service");
            response.put("message", ex.getMessage());
            return ResponseEntity.status(500).body(response);
        }
    }

    @PutMapping("/services/{id}")
    public ResponseEntity<?> updateService(@PathVariable("id") Long id, @RequestBody ServiceEntity serviceDetails) {
        System.out.println("============ UPDATE SERVICE INVOKED ============");
        System.out.println("Received request to update service with ID: " + id);
        System.out.println("Updated values:");
        System.out.println("  Code: " + serviceDetails.getCode());
        System.out.println("  Name: " + serviceDetails.getName());
        System.out.println("  Description: " + serviceDetails.getDescription());
        Map<String, Object> response = new HashMap<>();
        
        try {
            ServiceEntity service = serviceRepository.findById(id)
                    .orElseThrow(() -> new IllegalArgumentException("Service not found with ID: " + id));
            
            if (serviceDetails.getCode() != null) {
                service.setCode(serviceDetails.getCode());
            }
            if (serviceDetails.getName() != null) {
                service.setName(serviceDetails.getName());
            }
            if (serviceDetails.getDescription() != null) {
                service.setDescription(serviceDetails.getDescription());
            }
            
            System.out.println("Updating service in database...");
            ServiceEntity updatedService = serviceRepository.save(service);
            System.out.println("Service updated successfully with ID: " + updatedService.getId());
            System.out.println("==========================================");
            return ResponseEntity.ok(updatedService);
        } catch (DataIntegrityViolationException ex) {
            System.out.println("ERROR: Unique constraint violation - service code may already exist: " + ex.getMessage());
            System.out.println("==========================================");
            response.put("success", false);
            response.put("error", "Constraint violation");
            response.put("message", "Service code must be unique. The provided code already exists in the database.");
            return ResponseEntity.status(409).body(response);  // 409 Conflict
        } catch (IllegalArgumentException ex) {
            System.out.println("ERROR: Service not found: " + ex.getMessage());
            System.out.println("==========================================");
            response.put("success", false);
            response.put("error", "Service not found");
            response.put("message", ex.getMessage());
            return ResponseEntity.status(404).body(response);
        } catch (Exception ex) {
            System.out.println("ERROR updating service: " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("==========================================");
            response.put("success", false);
            response.put("error", "Error updating service");
            response.put("message", ex.getMessage());
            return ResponseEntity.status(500).body(response);
        }
    }

    @DeleteMapping("/services/{id}")
    public ResponseEntity<?> deleteService(@PathVariable("id") Long id) {
        System.out.println("============ DELETE SERVICE INVOKED ============");
        System.out.println("Received request to delete service with ID: " + id);
        Map<String, Object> response = new HashMap<>();
        
        try {
            ServiceEntity service = serviceRepository.findById(id)
                    .orElseThrow(() -> new IllegalArgumentException("Service not found with ID: " + id));
            
            serviceRepository.deleteById(id);
            System.out.println("Service with ID: " + id + " deleted successfully");
            System.out.println("===========================================");
            
            response.put("success", true);
            response.put("message", "Service deleted successfully");
            response.put("serviceId", id);
            return ResponseEntity.ok(response);
            
        } catch (DataIntegrityViolationException ex) {
            System.out.println("ERROR: Cannot delete service - has associated tokens: " + ex.getMessage());
            System.out.println("===========================================");
            
            response.put("success", false);
            response.put("error", "Cannot delete service");
            response.put("message", "This service has associated tokens and cannot be deleted. Please delete all tokens for this service first.");
            response.put("serviceId", id);
            return ResponseEntity.status(409).body(response);  // 409 Conflict
            
        } catch (IllegalArgumentException ex) {
            System.out.println("ERROR: Service not found: " + ex.getMessage());
            System.out.println("===========================================");
            
            response.put("success", false);
            response.put("error", "Service not found");
            response.put("message", ex.getMessage());
            response.put("serviceId", id);
            return ResponseEntity.status(404).body(response);  // 404 Not Found
            
        } catch (Exception ex) {
            System.out.println("ERROR deleting service: " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("===========================================");
            
            response.put("success", false);
            response.put("error", "Error deleting service");
            response.put("message", ex.getMessage());
            response.put("serviceId", id);
            return ResponseEntity.status(500).body(response);  // 500 Internal Server Error
        }
    }

    @PostMapping("/services")
    public ServiceEntity createService(@RequestBody ServiceEntity service) {
        System.out.println("============ CREATE SERVICE INVOKED ============");
        System.out.println("Received service creation request:");
        System.out.println("  Code: " + service.getCode());
        System.out.println("  Name: " + service.getName());
        System.out.println("  Description: " + service.getDescription());
        try {
            System.out.println("Saving service to database...");
            ServiceEntity savedService = serviceRepository.save(service);
            System.out.println("Service saved successfully with ID: " + savedService.getId());
            System.out.println("============================================");
            return savedService;
        } catch (Exception ex) {
            System.out.println("ERROR creating service: " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("============================================");
            throw ex;
        }
    }
}
