export const masterData = {
  states: [
    {
      id: 1,
      name: "Maharashtra",
      cities: [
        { id: 101, name: "Mumbai" },
        { id: 102, name: "Pune" },
        { id: 103, name: "Nagpur" },
        { id: 104, name: "Nashik" },
      ]
    },
    {
      id: 2,
      name: "Karnataka",
      cities: [
        { id: 201, name: "Bangalore" },
        { id: 202, name: "Mysore" },
        { id: 203, name: "Hubli" },
        { id: 204, name: "Mangalore" },
      ]
    },
    {
      id: 3,
      name: "Tamil Nadu",
      cities: [
        { id: 301, name: "Chennai" },
        { id: 302, name: "Coimbatore" },
        { id: 303, name: "Madurai" },
        { id: 304, name: "Salem" },
      ]
    },
    {
      id: 4,
      name: "Delhi",
      cities: [
        { id: 401, name: "New Delhi" },
        { id: 402, name: "Central Delhi" },
        { id: 403, name: "South Delhi" },
        { id: 404, name: "North Delhi" },
      ]
    },
    {
      id: 5,
      name: "Gujarat",
      cities: [
        { id: 501, name: "Ahmedabad" },
        { id: 502, name: "Surat" },
        { id: 503, name: "Vadodara" },
        { id: 504, name: "Rajkot" },
      ]
    }
  ],
  
  genders: [
    { id: "male", name: "Male" },
    { id: "female", name: "Female" },
    { id: "other", name: "Other" }
  ]
};

export const getCitiesByState = (stateId: number) => {
  const state = masterData.states.find(s => s.id === stateId);
  return state ? state.cities : [];
};
