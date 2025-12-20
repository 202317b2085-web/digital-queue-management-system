// package com.bits.digital.queue.management.controller;

// import com.bits.digital.queue.management.entity.Branch;
// import com.bits.digital.queue.management.entity.ServiceEntity;
// import com.bits.digital.queue.management.repository.BranchRepository;
// import com.bits.digital.queue.management.repository.ServiceRepository;
// import com.fasterxml.jackson.databind.ObjectMapper;
// import org.junit.jupiter.api.Test;
// import org.springframework.beans.factory.annotation.Autowired;
// import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
// import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
// import org.springframework.boot.test.mock.mockito.MockBean;
// import com.bits.digital.queue.management.config.JwtFilter;
// import com.bits.digital.queue.management.service.AuthService;
// import org.springframework.http.MediaType;
// import org.springframework.test.web.servlet.MockMvc;

// import java.util.List;

// import static org.mockito.ArgumentMatchers.any;
// import static org.mockito.Mockito.when;
// import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
// import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
// import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
// import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

// @WebMvcTest(BranchServiceController.class)
// @AutoConfigureMockMvc(addFilters = false)
// public class BranchServiceControllerTest {

//     @Autowired
//     private MockMvc mvc;

//     @Autowired
//     private ObjectMapper objectMapper;

//     @MockBean
//     private BranchRepository branchRepository;

//     @MockBean
//     private ServiceRepository serviceRepository;

//     @MockBean
//     private JwtFilter jwtFilter;

//     @MockBean
//     private AuthService authService;

//     @Test
//     void getAllBranches_returnsList() throws Exception {
//         Branch b = new Branch();
//         b.setId(1L);
//         b.setName("Main Branch");
//         b.setAddress("123 Main St");
//         b.setCapacity(100);

//         when(branchRepository.findAll()).thenReturn(List.of(b));

//         mvc.perform(get("/api/branches").accept(MediaType.APPLICATION_JSON))
//                 .andExpect(status().isOk())
//                 .andExpect(jsonPath("$[0].id").value(1))
//                 .andExpect(jsonPath("$[0].name").value("Main Branch"))
//                 .andExpect(jsonPath("$[0].address").value("123 Main St"))
//                 .andExpect(jsonPath("$[0].capacity").value(100));
//     }

//     @Test
//     void getAllServices_returnsList() throws Exception {
//         ServiceEntity s = new ServiceEntity();
//         s.setId(10L);
//         s.setCode("SVC1");
//         s.setName("General Service");
//         s.setDescription("Default service");

//         when(serviceRepository.findAll()).thenReturn(List.of(s));

//         mvc.perform(get("/api/services").accept(MediaType.APPLICATION_JSON))
//                 .andExpect(status().isOk())
//                 .andExpect(jsonPath("$[0].id").value(10))
//                 .andExpect(jsonPath("$[0].code").value("SVC1"))
//                 .andExpect(jsonPath("$[0].name").value("General Service"))
//                 .andExpect(jsonPath("$[0].description").value("Default service"));
//     }

//     @Test
//     void postBranch_createsAndReturns() throws Exception {
//         Branch in = new Branch();
//         in.setName("API Branch");
//         in.setAddress("456 API Ave");
//         in.setCapacity(25);

//         Branch saved = new Branch();
//         saved.setId(2L);
//         saved.setName(in.getName());
//         saved.setAddress(in.getAddress());
//         saved.setCapacity(in.getCapacity());

//         when(branchRepository.save(any(Branch.class))).thenReturn(saved);

//         mvc.perform(post("/api/branches")
//                         .contentType(MediaType.APPLICATION_JSON)
//                         .content(objectMapper.writeValueAsString(in)))
//                 .andExpect(status().isOk())
//                 .andExpect(jsonPath("$.id").value(2))
//                 .andExpect(jsonPath("$.name").value("API Branch"));
//     }

//     @Test
//     void postService_createsAndReturns() throws Exception {
//         ServiceEntity in = new ServiceEntity();
//         in.setCode("TST");
//         in.setName("Test Service");
//         in.setDescription("Created via API");

//         ServiceEntity saved = new ServiceEntity();
//         saved.setId(99L);
//         saved.setCode(in.getCode());
//         saved.setName(in.getName());
//         saved.setDescription(in.getDescription());

//         when(serviceRepository.save(any(ServiceEntity.class))).thenReturn(saved);

//         mvc.perform(post("/api/services")
//                         .contentType(MediaType.APPLICATION_JSON)
//                         .content(objectMapper.writeValueAsString(in)))
//                 .andExpect(status().isOk())
//                 .andExpect(jsonPath("$.id").value(99))
//                 .andExpect(jsonPath("$.code").value("TST"));
//     }
// }
