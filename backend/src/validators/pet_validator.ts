import { petTypeEnum } from "../models/pet";

export const petRegisterCheckName = (name: string) => {
  name = name.trim();
  return name.length <= 15 && name.length >= 3;
};

export const petRegisterCheckType = (type: string) => {
  type = type.trim();
  return Object.values(petTypeEnum.enumValues)
    .map((val) => val.toString())
    .includes(type);
};

export const petRegisterCheckBreed = (breed: string) => {
  breed = breed.trim();
  return breed.length <= 20 && breed.length >= 4;
};
