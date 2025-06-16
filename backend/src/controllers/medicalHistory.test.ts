import request from "supertest";
import { app } from "../services/app";
import { describe, it, beforeEach } from "@jest/globals";
import { MockPetService } from "../services/pet";
import { MockAuthService } from "../services/auth";
import{MockMedicalHistory} from "../services/medicalHistory"
import jwt from "jsonwebtoken";


describe("Medical history related a pet",()=>{
    let mockAuthService: MockAuthService;
    let mockPetService: MockPetService;
    let token: string;
    
    beforeEach(async () => {
        mockAuthService = new MockAuthService();
        mockPetService = new MockPetService();
        
        // Create a user and get token
        await mockAuthService.createUser("test@example.com", "password123", "Test User");
        token = await mockAuthService.createSession("test@example.com", "password123");
        
        app.locals.authService = mockAuthService;
        app.locals.petService = mockPetService;
    });
    
    it("Should create a new register and return the id", async () => {
        const MockAuthService = {
          createUser: jest.fn().mockResolvedValue(1),
          createSession: jest.fn().mockResolvedValue("mocked-session-token"),
          getOwnerProfile: jest
            .fn()
            .mockResolvedValue({
              id: 321,
              name: "Test Owner",
              email: "testowner@gmail.com",
            }),
          updateOwnerProfile: jest.fn().mockResolvedValue({
            id: 321,
            name: "Test Owner",
            email: "testowner@gmail.com",
          }),
        };
        app.locals.authService = MockAuthService;
        const mockPetService = new MockPetService();
        app.locals.petService = mockPetService;
        app.locals.medicalRegisterService = new MockMedicalHistory(mockPetService);
        const ownerResponse = await request(app)
          .post("/api/v1/owner")
          .send({
            email: "testowner@gmail.com",
            password: "password123",
            name: "Test Owner",
          })
          .set("Content-Type", "application/json")
          .set("Accept", "application/json")
          .expect(200)
          .expect("Content-Type", /json/);
    
        const ownerId = ownerResponse.body.id;
        const mockToken = jwt.sign({ sub: ownerId }, "81fee6c53cb1546d6a80");
        const postResponse2 = await request(app)
              .post("/api/v1/pet")
              .set("Authorization", `Bearer ${mockToken}`)
              .send({
                ownerId: ownerId,
                name: "Milo",
                birthday: "2021-02-15",
                type: "CAT",
                breed: "Siamese",
                weight: 2,
                chipNumber: "456",
                photoUrl: "http://example.com/milo.jpg",
              });
        const postResponse1 = await request(app)
              .post("/api/v1/register")
              .set("Authorization", `Bearer ${mockToken}`)
              .send({
                petId: postResponse2.body.id,
                nombre:"Control 1",      
                tipo: "Viseta Medica",   
                visitDate:"2025-06-12",     
                detalles: "fiebre"
              })
              .expect(200)
              .expect("Content-Type", /json/);
            });
      it("Should fail when trying to create a register without details", async ()=>{
        const MockAuthService = {
          createUser: jest.fn().mockResolvedValue(1),
          createSession: jest.fn().mockResolvedValue("mocked-session-token"),
          getOwnerProfile: jest
            .fn()
            .mockResolvedValue({
              id: 321,
              name: "Test Owner",
              email: "testowner@gmail.com",
            }),
          updateOwnerProfile: jest.fn().mockResolvedValue({
            id: 321,
            name: "Test Owner",
            email: "testowner@gmail.com",
          }),
        };
        app.locals.authService = MockAuthService;
        const mockPetService = new MockPetService();
        app.locals.petService = mockPetService;
        app.locals.medicalRegisterService = new MockMedicalHistory(mockPetService);
        const ownerResponse = await request(app)
          .post("/api/v1/owner")
          .send({
            email: "testowner@gmail.com",
            password: "password123",
            name: "Test Owner",
          })
          .set("Content-Type", "application/json")
          .set("Accept", "application/json")
          .expect(200)
          .expect("Content-Type", /json/);
    
        const ownerId = ownerResponse.body.id;
        const mockToken = jwt.sign({ sub: ownerId }, "81fee6c53cb1546d6a80");
        const postResponse2 = await request(app)
              .post("/api/v1/pet")
              .set("Authorization", `Bearer ${mockToken}`)
              .send({
                ownerId: ownerId,
                name: "Milo",
                birthday: "2021-02-15",
                type: "CAT",
                breed: "Siamese",
                weight: 2,
                chipNumber: "456",
                photoUrl: "http://example.com/milo.jpg",
              });
        const postResponse1 = await request(app)
              .post("/api/v1/register")
              .set("Authorization", `Bearer ${mockToken}`)
              .send({
                petId: postResponse2.body.id,
                nombre:"Control 1",      
                tipo: "Viseta Medica",   
                visitDate:"2025-06-12",     
                detalles: ""
              })
              .expect(400)
              .expect("Content-Type", /json/);
            expect(postResponse1.body).toEqual({
            error: "All field are required",
      });
    })
});

describe("Get all medical register related a one pet",()=>{
  let mockAuthService: MockAuthService;
    let mockPetService: MockPetService;
    let token: string;
    
  beforeEach(async () => {
      mockAuthService = new MockAuthService();
        mockPetService = new MockPetService();
        
        // Create a user and get token
        await mockAuthService.createUser("test@example.com", "password123", "Test User");
        token = await mockAuthService.createSession("test@example.com", "password123");
        
        app.locals.authService = mockAuthService;
        app.locals.petService = mockPetService;
  });
  it("should return all medical register related a one pet succesfully",async()=>{
    const MockAuthService = {
          createUser: jest.fn().mockResolvedValue(1),
          createSession: jest.fn().mockResolvedValue("mocked-session-token"),
          getOwnerProfile: jest
            .fn()
            .mockResolvedValue({
              id: 321,
              name: "Test Owner",
              email: "testowner@gmail.com",
            }),
          updateOwnerProfile: jest.fn().mockResolvedValue({
            id: 321,
            name: "Test Owner",
            email: "testowner@gmail.com",
          }),
        };
        app.locals.authService = MockAuthService;
        const mockPetService = new MockPetService();
        app.locals.petService = mockPetService;
        app.locals.medicalRegisterService = new MockMedicalHistory(mockPetService);
        const ownerResponse = await request(app)
          .post("/api/v1/owner")
          .send({
            email: "testowner@gmail.com",
            password: "password123",
            name: "Test Owner",
          })
          .set("Content-Type", "application/json")
          .set("Accept", "application/json")
          .expect(200)
          .expect("Content-Type", /json/);
    
        const ownerId = ownerResponse.body.id;
        const mockToken = jwt.sign({ sub: ownerId }, "81fee6c53cb1546d6a80");
        const postResponse2 = await request(app)
              .post("/api/v1/pet")
              .set("Authorization", `Bearer ${mockToken}`)
              .send({
                ownerId: ownerId,
                name: "Milo",
                birthday: "2021-02-15",
                type: "CAT",
                breed: "Siamese",
                weight: 2,
                chipNumber: "456",
                photoUrl: "http://example.com/milo.jpg",
              });
        
        const responseRegister1 = await request(app)
              .post("/api/v1/register")
              .set("Authorization", `Bearer ${mockToken}`)
              .send({
                petId: postResponse2.body.id,
                nombre:"Control 1",      
                tipo: "Viseta Medica",   
                visitDate:"2025-06-12",     
                detalles: "fiebre"
              })
              .expect(200)
              .expect("Content-Type", /json/);
        const responseRegister2 = await request(app)
              .post("/api/v1/register")
              .set("Authorization", `Bearer ${mockToken}`)
              .send({
                petId: postResponse2.body.id,
                nombre:"Control 2",      
                tipo: "Viseta Medica",   
                visitDate:"2025-06-12",     
                detalles: "medicamentos"
              })
              .expect(200)
              .expect("Content-Type", /json/);
        const petId=postResponse2.body.id;
        const response = await request(app)
              .get(`/api/v1/registers/ ${petId}`)
              .set("Authorization", `Bearer ${mockToken}`)
              .expect(200)
              .expect("Content-Type", /json/);
  })
  it("should return 404",async()=>{
    const MockAuthService = {
          createUser: jest.fn().mockResolvedValue(1),
          createSession: jest.fn().mockResolvedValue("mocked-session-token"),
          getOwnerProfile: jest
            .fn()
            .mockResolvedValue({
              id: 321,
              name: "Test Owner",
              email: "testowner@gmail.com",
            }),
          updateOwnerProfile: jest.fn().mockResolvedValue({
            id: 321,
            name: "Test Owner",
            email: "testowner@gmail.com",
          }),
        };
        app.locals.authService = MockAuthService;
        const mockPetService = new MockPetService();
        app.locals.petService = mockPetService;
        app.locals.medicalRegisterService = new MockMedicalHistory(mockPetService);
        const ownerResponse = await request(app)
          .post("/api/v1/owner")
          .send({
            email: "testowner@gmail.com",
            password: "password123",
            name: "Test Owner",
          })
          .set("Content-Type", "application/json")
          .set("Accept", "application/json")
          .expect(200)
          .expect("Content-Type", /json/);
    
        const ownerId = ownerResponse.body.id;
        const mockToken = jwt.sign({ sub: ownerId }, "81fee6c53cb1546d6a80");
        const postResponse2 = await request(app)
              .post("/api/v1/pet")
              .set("Authorization", `Bearer ${mockToken}`)
              .send({
                ownerId: ownerId,
                name: "Milo",
                birthday: "2021-02-15",
                type: "CAT",
                breed: "Siamese",
                weight: 2,
                chipNumber: "456",
                photoUrl: "http://example.com/milo.jpg",
              });
        
        const responseRegister1 = await request(app)
              .post("/api/v1/register")
              .set("Authorization", `Bearer ${mockToken}`)
              .send({
                petId: postResponse2.body.id,
                nombre:"Control 1",      
                tipo: "Viseta Medica",   
                visitDate:"2025-06-12",     
                detalles: "fiebre"
              })
              .expect(200)
              .expect("Content-Type", /json/);
        const responseRegister2 = await request(app)
              .post("/api/v1/register")
              .set("Authorization", `Bearer ${mockToken}`)
              .send({
                petId: postResponse2.body.id,
                nombre:"Control 2",      
                tipo: "Viseta Medica",   
                visitDate:"2025-06-12",     
                detalles: "medicamentos"
              })
              .expect(200)
              .expect("Content-Type", /json/);
        const petId=postResponse2.body.id;
        const response = await request(app)
              .get(`/api/v1/registers/555`)
              .set("Authorization", `Bearer ${mockToken}`)
              .expect(404)
              .expect("Content-Type", /json/);
            expect(response.body).toEqual({
            error: "Pet not found",
            });
  })
})


describe("Get one medical register related a one pet",()=>{
  let mockAuthService: MockAuthService;
    let mockPetService: MockPetService;
    let token: string;
    
  beforeEach(async () => {
      mockAuthService = new MockAuthService();
        mockPetService = new MockPetService();
        
        // Create a user and get token
        await mockAuthService.createUser("test@example.com", "password123", "Test User");
        token = await mockAuthService.createSession("test@example.com", "password123");
        
        app.locals.authService = mockAuthService;
        app.locals.petService = mockPetService;
  });
  it("should return all medical register related a one pet succesfully",async()=>{
    const MockAuthService = {
          createUser: jest.fn().mockResolvedValue(1),
          createSession: jest.fn().mockResolvedValue("mocked-session-token"),
          getOwnerProfile: jest
            .fn()
            .mockResolvedValue({
              id: 321,
              name: "Test Owner",
              email: "testowner@gmail.com",
            }),
          updateOwnerProfile: jest.fn().mockResolvedValue({
            id: 321,
            name: "Test Owner",
            email: "testowner@gmail.com",
          }),
        };
        app.locals.authService = MockAuthService;
        const mockPetService = new MockPetService();
        app.locals.petService = mockPetService;
        app.locals.medicalRegisterService = new MockMedicalHistory(mockPetService);
        const ownerResponse = await request(app)
          .post("/api/v1/owner")
          .send({
            email: "testowner@gmail.com",
            password: "password123",
            name: "Test Owner",
          })
          .set("Content-Type", "application/json")
          .set("Accept", "application/json")
          .expect(200)
          .expect("Content-Type", /json/);
    
        const ownerId = ownerResponse.body.id;
        const mockToken = jwt.sign({ sub: ownerId }, "81fee6c53cb1546d6a80");
        const postResponse2 = await request(app)
              .post("/api/v1/pet")
              .set("Authorization", `Bearer ${mockToken}`)
              .send({
                ownerId: ownerId,
                name: "Milo",
                birthday: "2021-02-15",
                type: "CAT",
                breed: "Siamese",
                weight: 2,
                chipNumber: "456",
                photoUrl: "http://example.com/milo.jpg",
              });
        
        const responseRegister1 = await request(app)
              .post("/api/v1/register")
              .set("Authorization", `Bearer ${mockToken}`)
              .send({
                petId: postResponse2.body.id,
                nombre:"Control 1",      
                tipo: "Viseta Medica",   
                visitDate:"2025-06-12",     
                detalles: "fiebre"
              })
              .expect(200)
              .expect("Content-Type", /json/);
        const responseRegister2 = await request(app)
              .post("/api/v1/register")
              .set("Authorization", `Bearer ${mockToken}`)
              .send({
                petId: postResponse2.body.id,
                nombre:"Control 2",      
                tipo: "Viseta Medica",   
                visitDate:"2025-06-12",     
                detalles: "medicamentos"
              })
              .expect(200)
              .expect("Content-Type", /json/);
        const petId=postResponse2.body.id
        const registerId=responseRegister2.body.id;
        const response = await request(app)
              .get(`/api/v1/register/${petId}/${registerId}`)
              .set("Authorization", `Bearer ${mockToken}`)
              .expect(200)
              .expect("Content-Type", /json/);
  })
})
