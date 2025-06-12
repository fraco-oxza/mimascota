import request from "supertest";
import { app } from "../services/app";
import { describe, it } from "@jest/globals";
import { MockPetService } from "../services/pet";


describe("Pet related test", () => {
    
    it("Should create a new pet and return the id", async () => {
        app.locals.petService = new MockPetService()
        const response = await request(app)
        .post("/api/v1/pet")
        .send({
            name: "Firulais",
            birthday: "2020-01-01",
            type: "DOG",
            breed: "Labrador",
            chipNumber: "1234567890",
            photoUrl: "http://example.com/firulais.jpg"
        })
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(200)
        .expect("Content-Type", /json/);
    });
    it("Should fail when trying to create a pet without name", async () => {
        app.locals.petService = new MockPetService();
        const response = await request(app)
        .post("/api/v1/pet")
        .send({
            birthday: "2020-01-01",
            type: "DOG",
            breed: "Labrador",
            chipNumber: "1234567890",
            photoUrl: "http://example.com/firulais.jpg"
        })
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(400)
        .expect("Content-Type", /json/);

        expect(response.body).toEqual({
            error: "All fields are required"
        });
    });
    it("Should fail when trying to create a pet with an existing name", async () => {
        app.locals.petService = new MockPetService();
        await request(app)
        .post("/api/v1/pet")
        .send({
            name: "Firulais",
            birthday: "2020-01-01",
            type: "DOG",
            breed: "Labrador",
            chipNumber: "1234567890",
            photoUrl: "http://example.com/firulais.jpg"
        });

        const response = await request(app)
        .post("/api/v1/pet")
        .send({
            name: "Firulais",
            birthday: "2020-01-01",
            type: "DOG",
            breed: "Labrador",
            chipNumber: "1234567890",
            photoUrl: "http://example.com/firulais.jpg"
        })
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .expect(400)
        .expect("Content-Type", /json/);

        expect(response.body).toEqual({
            error: "Pet already exists"
        });
    });
});