export interface User {
  id: string;
  username: string;
  password: string;
}

export interface City {
  id: string;
  name: string;
}

export interface Message {
  id: string;
  message: string;
  targetCity: string;
  createdAt: string;
}

const users: User[] = [
  {
    id: "user-demo",
    username: "demo",
    password: "demo123",
  },
];

const cities: City[] = [
  { id: "city-syd", name: "Sydney" },
  { id: "city-lon", name: "London" },
  { id: "city-nyc", name: "New York" },
  { id: "city-tok", name: "Tokyo" },
];

const messages: Message[] = [];

export const store = {
  users,
  cities,

  findUserByCredentials(username: string, password: string): User | undefined {
    return users.find(
      (u) => u.username === username && u.password === password
    );
  },

  findCityByName(name: string): City | undefined {
    return cities.find(
      (c) => c.name.toLowerCase() === name.trim().toLowerCase()
    );
  },

  addMessage(message: string, targetCity: string): Message {
    const record: Message = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      message,
      targetCity,
      createdAt: new Date().toISOString(),
    };
    messages.push(record);
    return record;
  },

  getMessagesForCity(cityName: string): Message[] {
    return messages.filter(
      (m) => m.targetCity.toLowerCase() === cityName.trim().toLowerCase()
    );
  },
};
