import api from '../../api/axios.js'

export async function getEquipment() {
  const response = await api.get('/equipment')
  return response.data
}

export async function getEquipmentById(id) {
  const response = await api.get(`/equipment/${id}`)
  return response.data
}

export async function createEquipment(data) {
  const response = await api.post('/equipment', data)
  return response.data
}

export async function updateEquipment(id, data) {
  const response = await api.patch(`/equipment/${id}`, data)
  return response.data
}

export async function deleteEquipment(id) {
  const response = await api.delete(`/equipment/${id}`)
  return response.data
}
