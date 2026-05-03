import MockAdapter from 'axios-mock-adapter';
import api from './api';

const mock = new MockAdapter(api, { delayResponse: 500 }); // simulated network delay

// Dummy Data
let users = [
  { id: 1, name: 'Admin', email: 'admin@example.com', role: 'ROLE_ADMIN' },
  { id: 2, name: 'Dr. Jane Smith', email: 'jane@example.com', role: 'ROLE_DOCTOR' },
  { id: 3, name: 'John Doe', email: 'john@example.com', role: 'ROLE_PATIENT' },
  { id: 4, name: 'Dr. Robert Chen', email: 'robert@example.com', role: 'ROLE_DOCTOR' },
  { id: 5, name: 'Dr. Emily Davis', email: 'emily@example.com', role: 'ROLE_DOCTOR' },
  { id: 6, name: 'Dr. Michael Taylor', email: 'michael@example.com', role: 'ROLE_DOCTOR' },
  { id: 7, name: 'Dr. Sarah Wilson', email: 'sarah@example.com', role: 'ROLE_DOCTOR' },
];

let doctors = [
  { id: 1, userId: 2, name: 'Jane Smith', email: 'jane@example.com', specialization: 'Cardiologist', experience: 10, fees: 500, isAvailableToday: true },
  { id: 2, userId: 4, name: 'Robert Chen', email: 'robert@example.com', specialization: 'Neurologist', experience: 15, fees: 800, isAvailableToday: true },
  { id: 3, userId: 5, name: 'Emily Davis', email: 'emily@example.com', specialization: 'Dermatologist', experience: 8, fees: 400, isAvailableToday: false },
  { id: 4, userId: 6, name: 'Michael Taylor', email: 'michael@example.com', specialization: 'Orthopedist', experience: 20, fees: 1000, isAvailableToday: true },
  { id: 5, userId: 7, name: 'Sarah Wilson', email: 'sarah@example.com', specialization: 'Pediatrician', experience: 5, fees: 300, isAvailableToday: true },
];

let appointments = [
  { id: 1, patientId: 3, patientName: 'John Doe', doctorId: 1, doctorName: 'Jane Smith', doctorSpecialization: 'Cardiologist', date: '2026-05-15', time: '10:00:00', status: 'PENDING' }
];

// Generates a mock JWT token string
const generateToken = (user) => btoa(JSON.stringify({ ...user, exp: (Date.now() / 1000) + 86400 })); 

// 1. Auth Intercepts
mock.onPost('/api/auth/login').reply(config => {
  const { email } = JSON.parse(config.data);
  const user = users.find(u => u.email === email);
  if (user) {
    return [200, { token: generateToken(user), id: user.id, name: user.name, email: user.email, role: user.role }];
  }
  return [400, { error: 'Invalid email or password' }];
});

mock.onPost('/api/auth/register').reply(config => {
  const data = JSON.parse(config.data);
  const newUser = { id: users.length + 1, name: data.name, email: data.email, role: data.role || 'ROLE_PATIENT' };
  users.push(newUser);
  
  if (data.role === 'ROLE_DOCTOR') {
    doctors.push({
      id: doctors.length + 1,
      userId: newUser.id,
      name: newUser.name,
      email: newUser.email,
      specialization: data.specialization,
      experience: data.experience,
      fees: data.fees,
      isAvailableToday: true
    });
  }
  
  return [200, { token: generateToken(newUser), id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role }];
});

// 2. Doctor Intercepts
mock.onGet('/api/doctors/public').reply(200, doctors);

mock.onGet(/\/api\/doctors\/user\/\d+/).reply(config => {
  const userId = parseInt(config.url.split('/').pop());
  const doctor = doctors.find(d => d.userId === userId);
  return doctor ? [200, doctor] : [404, { error: 'Doctor not found' }];
});

mock.onPut(/\/api\/doctors\/\d+\/availability/).reply(config => {
  const doctorId = parseInt(config.url.split('/')[3]);
  const params = new URLSearchParams(config.url.split('?')[1]);
  const isAvailable = params.get('isAvailable') === 'true';
  const doctor = doctors.find(d => d.id === doctorId);
  
  if (doctor) {
    doctor.isAvailableToday = isAvailable;
    return [200, doctor];
  }
  return [404, {}];
});

// 3. Appointment Intercepts
mock.onGet('/api/appointments/patient').reply(200, appointments);

mock.onGet(/\/api\/appointments\/doctor\/\d+/).reply(config => {
  const doctorId = parseInt(config.url.split('/').pop());
  return [200, appointments.filter(a => a.doctorId === doctorId)];
});

mock.onGet('/api/appointments/admin/all').reply(200, appointments);

mock.onPost('/api/appointments').reply(config => {
  const data = JSON.parse(config.data);
  const doc = doctors.find(d => d.id === parseInt(data.doctorId));
  
  if (!doc) return [404, { error: 'Doctor not found' }];
  
  const newApp = {
    id: appointments.length + 1,
    patientId: 3, // Mock logged in user
    patientName: 'John Doe',
    doctorId: doc.id,
    doctorName: doc.name,
    doctorSpecialization: doc.specialization,
    date: data.date,
    time: data.time,
    status: 'PENDING'
  };
  appointments.push(newApp);
  return [200, newApp];
});

mock.onPut(/\/api\/appointments\/\d+\/status/).reply(config => {
  const appId = parseInt(config.url.split('/')[3]);
  const params = new URLSearchParams(config.url.split('?')[1]);
  const status = params.get('status');
  const app = appointments.find(a => a.id === appId);
  
  if (app) {
    app.status = status;
    return [200, app];
  }
  return [404, {}];
});

// 4. Chatbot AI Intercepts
mock.onPost('/api/chat').reply(config => {
  const data = JSON.parse(config.data);
  const userMsg = data.message.toLowerCase();
  
  let reply = "I'm not sure I understand. I can help you find a doctor! Tell me about your illness or budget.";
  
  // Heuristics for illness
  let matchedSpec = null;
  if (userMsg.includes('heart') || userMsg.includes('cardio')) matchedSpec = 'Cardiologist';
  else if (userMsg.includes('brain') || userMsg.includes('neuro') || userMsg.includes('headache')) matchedSpec = 'Neurologist';
  else if (userMsg.includes('skin') || userMsg.includes('rash') || userMsg.includes('acne')) matchedSpec = 'Dermatologist';
  else if (userMsg.includes('bone') || userMsg.includes('joint') || userMsg.includes('ortho')) matchedSpec = 'Orthopedist';
  else if (userMsg.includes('child') || userMsg.includes('kid') || userMsg.includes('baby') || userMsg.includes('pediatric')) matchedSpec = 'Pediatrician';

  // Heuristics for budget
  const wantsCheap = userMsg.includes('cheap') || userMsg.includes('affordable') || userMsg.includes('budget') || userMsg.includes('low cost');
  
  // Greeting
  if (userMsg.includes('hi') || userMsg.includes('hello') || userMsg.includes('hey') || userMsg.includes('new')) {
    reply = "Welcome to the city! 👋 I'm your AI Medical Assistant. I can help you find the best doctors here. What kind of medical issue are you experiencing?";
  }
  
  // Matching Logic
  if (matchedSpec) {
    let availableDocs = doctors.filter(d => d.specialization === matchedSpec);
    
    if (wantsCheap) {
      availableDocs.sort((a, b) => a.fees - b.fees);
    } else {
      // Sort by experience by default
      availableDocs.sort((a, b) => b.experience - a.experience);
    }
    
    if (availableDocs.length > 0) {
      const bestMatch = availableDocs[0];
      reply = `Based on what you told me, I highly recommend Dr. ${bestMatch.name}. They are an excellent ${bestMatch.specialization} with ${bestMatch.experience} years of experience. ${wantsCheap ? 'They are very affordable with' : 'Their consultation'} fees are ₹${bestMatch.fees}.`;
    } else {
      reply = `I'm sorry, I couldn't find any available ${matchedSpec}s at the moment.`;
    }
  } else if (wantsCheap && !userMsg.includes('hi')) {
    // Just wants cheap doctors
    let availableDocs = [...doctors].sort((a, b) => a.fees - b.fees);
    const bestMatch = availableDocs[0];
    reply = `If you're on a strict budget, Dr. ${bestMatch.name} (${bestMatch.specialization}) has the lowest fees in the city at just ₹${bestMatch.fees}.`;
  }

  return [200, { reply }];
});

export default mock;
