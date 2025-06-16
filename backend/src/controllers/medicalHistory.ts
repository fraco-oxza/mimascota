import express from "express";
import { app } from "../services/app";


export async function createMedicalRegister( 
    request: express.Request,
    response: express.Response):Promise<void> {
    
try {
    const {
        petId,
        nombre,      
        tipo,   
        visitDate,     
        detalles
    } = request.body;
    if (!petId || !nombre|| !tipo || !visitDate || !detalles) {
      response.status(400).json({ error: "All field are required" });
      return;
    }

    const pet = await app.locals.medicalRegisterService.getAPet(Number(request.body.petId));
    if (!pet) {
      response.status(404).json({ error: "Pet not found" });
      return;
    }
    
    if (pet.ownerId !== request.user?.id) {
      response.status(403).json({ error: "Unauthorized" });
      return;
    }

    const id = await app.locals.medicalRegisterService.createMedicalRegister(
        petId,
        nombre,      
        tipo,   
        visitDate,     
        detalles
    );

    response.status(200).json({
        id,
        petId,
        nombre,      
        tipo,   
        visitDate,     
        detalles
    });
  } catch (err: any) {
    if (err.message === "Medical register already exists") {
      response.status(400).json({ error: err.message });
    } else {
      console.error("Error creating medical register:", err);
      response.status(500).json({ error: "Internal server error" });
    }
  }
}

export async function getMedicalHistoryByPetId( 
    request: express.Request,
    response: express.Response):Promise<void> {
    const { petId } = request.params;
    if (!petId) {
        response.status(400).json({ error: "petId is required" });
        return;
    }
    try {
        const pet = await app.locals.petService.getAPetByPetId(Number(petId));
        if (!pet) {
            response.status(404).json({ error: "Pet not found" });
            return;
        }
        if (pet.ownerId !== request.user?.id) {
            response.status(403).json({ error: "Unauthorized" });
            return;
        }
        const medicalHistory = await app.locals.medicalRegisterService.getMedicalHistoryByPetId(Number(petId));
        response.status(200).json(medicalHistory);
    } catch (err: any) {
        console.error("Error fetching medical history:", err);
        response.status(500).json({ error: "Internal server error" });
    }
}

export async function getOneMedicalHistory( 
    request: express.Request,
    response: express.Response):Promise<void> {
    const {petId} = request.params;
    const { registerId } = request.params;
    console.log(request.params)
    if (!registerId) {
        response.status(400).json({ error: "petId is required" });
        return;
    }
    try {
        const register = await app.locals.medicalRegisterService.getOneMedicalHistory(Number(registerId));
        if (!register) {
            response.status(404).json({ error: "Register not found" });
            return;
        }
        const pet = await app.locals.medicalRegisterService.getAPet(Number(petId));
        if (!pet) {
            response.status(404).json({ error: "Pet not found" });
            return;
        }
        if (pet.ownerId !== request.user?.id) {
            response.status(403).json({ error: "Unauthorized" });
            return;
        }
        response.status(200).json(register);
    } catch (err: any) {
        console.error("Error fetching medical history:", err);
        response.status(500).json({ error: "Internal server error" });
    }
}