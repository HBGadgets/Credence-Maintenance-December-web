import axios from 'axios'
import Cookies from 'js-cookie'
import { formatDateToDDMMYYYY } from '../../customhooks/useFormattedDate'

const TOKEN = Cookies.get('crdnsMaintToken')

// Truncate to 3 decimal places without rounding up (e.g. 0.949999 -> 0.949, 0.838999999992 -> 0.838)
export const truncateTo3Decimals = (val) => {
  if (val === undefined || val === null || val === '') return 0
  const str = val.toString()
  if (str.includes('.')) {
    const [intPart, decPart] = str.split('.')
    return parseFloat(`${intPart}.${decPart.slice(0, 3)}`)
  }
  return Number(val) || 0
}

// Get Warehouse (with search + pagination)
export const getWarehouseApi = async ({ queryKey }) => {
  const [_key, { search, page, limit }] = queryKey

  if (!TOKEN) throw new Error('Authentication token not found')

  const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/warehouse/get`, {
    params: {
      search: search || '',
      page,
      limit,
    },
    headers: { Authorization: `Bearer ${TOKEN}` },
  })

  return {
    data: data.data.map((item) => ({
      id: item._id,
      wareHouseName: item.wareHouseName || 'Unknown',
      location: item.location || 'Unknown',
    })),
    total: data.total,
    totalPages: data.totalPages,
    page: data.page,
  }
}

// POST Warehouse
export const postWarehouseApi = async (create) => {
  try {
    const response = await axios.post(`${import.meta.env.VITE_API_URL}/api/warehouse/add`, create, {
      headers: { Authorization: `Bearer ${TOKEN}` },
    })

    return response.data
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to create warehouse')
  }
}

// PATCH Warehouse
export const patchWarehouseApi = async (id, data) => {
  try {
    const response = await axios.patch(
      `${import.meta.env.VITE_API_URL}/api/warehouse/update/${id}`,
      data,
      {
        headers: { Authorization: `Bearer ${TOKEN}` },
      },
    )

    return response.data
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Update failed')
  }
}

// DELETE Warehouse
export const deleteWarehouseApi = async (id) => {
  try {
    const response = await axios.delete(
      `${import.meta.env.VITE_API_URL}/api/warehouse/delete/${id}`,
      {
        headers: { Authorization: `Bearer ${TOKEN}` },
      },
    )

    return response.data
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Delete failed')
  }
}

// warehouse profile by id

export const getWarehouseProfileApi = async ({ queryKey }) => {
  const [_key, { search, page, limit, id }] = queryKey

  if (!TOKEN) throw new Error('Authentication token not found')

  const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/warehouseproduct/get`, {
    params: {
      warehouseId: id,
      search: search || '',
      page,
      limit,
    },
    headers: { Authorization: `Bearer ${TOKEN}` },
  })

  const formattedData = data.data.flatMap((item) =>
    item.products.map((product) => ({
      id: `${item._id}-${product._id}`,

      warehouseId: item.warehouseId?._id,
      wareHouseName: item.warehouseId?.wareHouseName || 'Unknown',
      location: item.warehouseId?.location || 'Unknown',

      productId: product.productId?._id,
      productName: product.productId?.name || 'Unknown',
      bagSize: product.bagSize || 0,
      totalBags: product.totalBags || 0,
      quantityMT: truncateTo3Decimals(product.quantityMT),
      productTotalCountMT: truncateTo3Decimals(product.productTotalCountMT),
    })),
  )

  return {
    data: formattedData,
    total: data.totalItems,
    totalPages: data.totalPages,
    page: data.page,
    limit: data.limit,
  }
}

// ----------------------------------------------------------------------------------------------------

// Product list section

// Get Warehouse Product List (with search + pagination)
export const getInventoryApi = async ({ queryKey }) => {
  const [_key, { search, page, limit }] = queryKey

  if (!TOKEN) throw new Error('Authentication token not found')

  const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/warehouse/product`, {
    params: {
      search: search || '',
      page,
      limit,
    },
    headers: { Authorization: `Bearer ${TOKEN}` },
  })

  return {
    data: data.data.map((item) => ({
      _id: item._id,
      id: item._id,
      productName: item.name || 'Unknown',
      category: item.category || 'Unknown',
    })),
    total: data.total,
    totalPages: data.totalPages,
    page: data.page,
    hasMore: data.page < data.totalPages,
  }
}

// POST Warehouse
export const postInvenotryApi = async (create) => {
  try {
    const response = await axios.post(
      `${import.meta.env.VITE_API_URL}/api/warehouse/product`,
      create,
      {
        headers: { Authorization: `Bearer ${TOKEN}` },
      },
    )

    return response.data
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to create Inventory')
  }
}

// PATCH Warehouse
export const patchInventoryApi = async (id, data) => {
  try {
    const response = await axios.patch(
      `${import.meta.env.VITE_API_URL}/api/warehouse/product/${id}`,
      data,
      {
        headers: { Authorization: `Bearer ${TOKEN}` },
      },
    )

    return response.data
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Update failed')
  }
}

// DELETE Warehouse
export const deleteInventoryApi = async (id) => {
  try {
    const response = await axios.delete(
      `${import.meta.env.VITE_API_URL}/api/warehouse/product/${id}`,
      {
        headers: { Authorization: `Bearer ${TOKEN}` },
      },
    )

    return response.data
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Delete failed')
  }
}

// ----------------------------------------------------------------------------------------------

//  inventory section

// get api for warehouse name droplist

export const getWarehouseListApi = async ({ search, page, limit }) => {
  if (!TOKEN) throw new Error('Authentication token not found')

  const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/warehouse/dropdown/list`, {
    params: {
      search: search || '',
      page,
      limit,
    },
    headers: { Authorization: `Bearer ${TOKEN}` },
  })

  return {
    data: data.data.map((item) => ({
      _id: item._id,
      id: item._id,
      wareHouseName: item.wareHouseName || 'Unknown',
    })),
    total: data.total,
    totalPages: data.totalPages,
    page: data.page,
    hasMore: data.page < data.totalPages,
  }
}

//  get api for inventory and warehouse details

export const getInventoryProductListApi = async ({ queryKey }) => {
  const [_key, { search, page, limit }] = queryKey

  if (!TOKEN) throw new Error('Authentication token not found')

  const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/warehouseproduct/get`, {
    params: {
      search: search || '',
      page,
      limit,
    },
    headers: { Authorization: `Bearer ${TOKEN}` },
  })

  return {
    data: data.data.flatMap((item) =>
      item.products.map((p) => ({
        _id: item._id,
        wareHouseName: item.warehouseId?.wareHouseName || 'Unknown',
        location: item.warehouseId?.location || '',
        capacityKg: item.warehouseId?.capacityKg || '',
        totalQuantityKg: item.totalQuantityKg || ' ',
        // product section
        productId: p.productId?._id,
        productName: p.productId?.name,
        quantityKg: p.quantityKg,
        bagSizeKg: p.bagSizeKg,
        totalBags: p.totalBags,
      })),
    ),

    total: data.totalItems,
    totalPages: data.totalPages,
    page: data.page,
  }
}

// POST Warehouse and product list
export const postInvenotryProductListApi = async (create) => {
  try {
    const response = await axios.post(
      `${import.meta.env.VITE_API_URL}/api/warehouseproduct/add`,
      create,
      {
        headers: { Authorization: `Bearer ${TOKEN}` },
      },
    )

    return response.data
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to create Inventory')
  }
}

// PATCH Warehouse and productlist
export const patchInventoryProductListApi = async (id, data) => {
  try {
    const response = await axios.patch(
      `${import.meta.env.VITE_API_URL}/api/warehouseproduct/update/${id}`,
      data,
      {
        headers: { Authorization: `Bearer ${TOKEN}` },
      },
    )

    return response.data
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Update failed')
  }
}

// DELETE Warehouse
export const deleteInventoryProductListApi = async (id) => {
  try {
    const response = await axios.delete(
      `${import.meta.env.VITE_API_URL}/api/warehouseproduct/delete/${id}`,
      {
        headers: { Authorization: `Bearer ${TOKEN}` },
      },
    )

    return response.data
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Delete failed')
  }
}

// --------------------------------------------------------------------------------------------------

// Godown LR tp pass

export const getGodownTPApi = async ({ queryKey }) => {
  const [
    _key,
    {
      search,
      page,
      limit,
      consignorId,
      consigneeId,
      companyId,
      workerId,
      status,
      supervisorId,
      startDate,
      endDate,
    } = {},
  ] = queryKey

  const authToken = Cookies.get('crdnsMaintToken') || TOKEN
  if (!authToken) throw new Error('Authentication token not found')

  const params = {
    search: search || '',
    page,
    limit,
  }

  // Add supervisorId filter if provided
  if (supervisorId) {
    params.supervisorId = supervisorId
  }

  // Add consignorId filter if provided
  if (consignorId) {
    params.consignorId = consignorId
  }

  // Add consigneeId filter if provided
  if (consigneeId) {
    params.consigneeId = consigneeId
  }

  // worker
  if (workerId) {
    params.workerId = workerId
  }

  // Company
  if (companyId) {
    params.companyId = companyId
  }

  // Status
  if (status && status !== 'All') {
    params.status = status
  }

  // Date Range
  if (startDate) {
    params.startDate = startDate
  }
  if (endDate) {
    params.endDate = endDate
  }

  const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/godown-lorry-receipt/get`, {
    params,
    headers: { Authorization: `Bearer ${authToken}` },
  })

  console.log('All Lorry Receipts Data: ', data)

  // return final mapped structure
  return {
    total: data.total,
    page: data.page,
    limit: data.limit,

    receipts: data.receipts.map((item) => ({
      ...item,
      id: item._id,
      date: formatDateToDDMMYYYY(item.date),
      originalDate: item.date,
      receiptNo: item.receiptNo,
      issuedBy: item.issuedBy,
      receivedBy: item.receivedBy,

      companyId: item.companyId?._id,
      companyName: item.companyId?.companyName,
      companyEmail: item.companyId?.email,
      companyAddress: item.companyId?.address,
      companymobileNumber: item.companyId?.mobileNumber,
      companyofficeNumber: item.companyId?.officeNumber,
      companygstNumber: item.companyId?.gstNumber,
      digitalSignatureId: item.companyId?.digitalSignatureId,

      consignorId: item.consignorId,
      consignorName: item.consignorName,
      consignorAddress: item.consignorAddress,
      consigneeId: item.consigneeId,
      consigneeName: item.consigneeName,
      consigneeAddress: item.consigneeAddress,

      workerId: item.workerId?._id ?? item.workerId,
      workerName: item.workerId?.name ?? item.workerName,

      materialOwnerId: item.materialOwnerId?._id || item.materialId?._id,
      martialOwnerName: item.materialOwnerId?.name || item.materialOwnerName,
      martialOwnerAddress: item.materialOwnerId?.address || item.materialOwnerAddress,

      startLocation: item.startLocation,
      endLocation: item.endLocation,

      vehicleId: item.vehicleId,
      vehicleName: item.vehicleName,

      driverId: item.driverId,
      driverName: item.driverName,
      supervisorId: item.supervisorId,

      acknowledgementImage: item.acknowledgementImage,

      products:
        item.products?.map((p) => ({
          warehouseId: p.warehouseId,
          warehouseName: p.warehouseName,
          productId: p.productId,
          productName: p.productName,
          quantityMT: p.quantityMT || '0',
          bagSize: p.bagSize || '0',
          totalBags: p.totalBags || '0',
          updatedQuantityMT: p.updatedQuantityMT || '0',
          id: p._id,
        })) || [],

      customerRate: item.customerRate || '0',
      totalAmount: item.totalAmount || '0',
      transporterRate: item.transporterRate || '0',
      totalTransporterAmount: item.totalTransporterAmount || '0',
      transporterRateOn: item.transporterRateOn || '0',
      customerRateOn: item.customerRateOn || '0',
      customerFreight: item.customerFreight || '0',
      transporterFreight: item.transporterFreight || '0',
      status: item.status,
      completedTpCancelReason:
        item.completedTpCancelReason ||
        item.cancelReason ||
        item.cancellationReason ||
        item.completedCancelReason ||
        item.reason ||
        '',
      completedTpCancelledAt: item.completedTpCancelledAt || item.cancelledAt || null,
      completedTpCancelledBy: item.completedTpCancelledBy || item.cancelledBy || null,
      rawItem: item,
    })),
  }
}

// post
export const postGodownTPApi = async (create) => {
  try {
    const response = await axios.post(
      `${import.meta.env.VITE_API_URL}/api/godown-lorry-receipt/create`,
      create,
      {
        headers: { Authorization: `Bearer ${TOKEN}` },
      },
    )

    return response.data
  } catch (error) {
    // If server returns 500 internal error
    if (error.response?.status === 500) {
      throw new Error('Server Error (500): Please try again later.')
    }

    // Other API errors
    throw new Error(error.response?.data?.message || 'Failed to create Inventory')
  }
}

// PATCH Warehouse and productlist
// export const patchGodownTPApi = async (id, data) => {
//     try {
//         const response = await axios.patch(
//             `${import.meta.env.VITE_API_URL}/api/godown-lorry-receipt/update/${id}`,
//             data,
//             {
//                 headers: { Authorization: `Bearer ${TOKEN}` },
//             }
//         );

//         return response.data;
//     } catch (error) {
//         throw new Error(error.response?.data?.message || 'Update failed');
//     }
// };

// Status update

export const patchGodownTPStatusApi = async (id, data) => {
  try {
    const response = await axios.patch(
      `${import.meta.env.VITE_API_URL}/api/godown-lorry-receipt/update-status/${id}`,
      data,
      {
        headers: { Authorization: `Bearer ${TOKEN}` },
      },
    )

    return response.data
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Update failed')
  }
}

// DELETE Warehouse
export const deleteGodownTPApi = async (id) => {
  try {
    const response = await axios.delete(
      `${import.meta.env.VITE_API_URL}/api/godown-lorry-receipt/softdelete/${id}`,
      {
        headers: { Authorization: `Bearer ${TOKEN}` },
      },
    )

    return response.data
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Delete failed')
  }
}

// acknowledgementImage

export const patchAcknowledgementsApi = async (id, formData) => {
  try {
    const response = await axios.patch(
      `${import.meta.env.VITE_API_URL}/api/godown-lorry-receipt/update-status/${id}`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${TOKEN}`,
        },
      },
    )
    return response.data
  } catch (error) {
    console.error('Error:', error.response?.data || error.message)
    throw error
  }
}

// Cancel Completed Godown LR / Trip API
export const cancelCompletedGodownTPApi = async (id, payload) => {
  try {
    const token = Cookies.get('crdnsMaintToken') || TOKEN
    const response = await axios.patch(
      `${import.meta.env.VITE_API_URL}/api/godown-lorry-receipt/cancel-completed/${id}`,
      payload,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      },
    )

    return response.data
  } catch (error) {
    throw error
  }
}

export const cancelCompletedTripApi = cancelCompletedGodownTPApi

// Verify Password API
export const verifyPasswordApi = async (password) => {
  try {
    const token = Cookies.get('crdnsMaintToken') || TOKEN
    const backendUrl = (import.meta.env.VITE_API_CREDENCE_BACKEND || '').replace(/\/+$/, '')
    const primaryUrl = `${backendUrl}/superadmin/verifypassword`

    try {
      const response = await axios.post(
        primaryUrl,
        { password },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        },
      )
      return response.data
    } catch (error) {
      if (error?.response?.status === 404) {
        const fallbackUrl = `${backendUrl}/api/superadmin/verifypassword`
        const fallbackResponse = await axios.post(
          fallbackUrl,
          { password },
          {
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
          },
        )
        return fallbackResponse.data
      }
      throw error
    }
  } catch (error) {
    throw error
  }
}

// ------------------------------------------------------------------------------------------------------

// Railhead Get Api

export const getRailHeadApi = async (context = {}) => {
  const queryKey = context?.queryKey || ['RailHead', {}]
  const [_key, params = {}] = queryKey
  const { search = '', page = 1, limit = 10 } = params || {}

  const token = Cookies.get('crdnsMaintToken') || TOKEN
  if (!token) throw new Error('Authentication token not found')

  const response = await axios.get(`${import.meta.env.VITE_API_URL}/api/railhead/get`, {
    params: {
      search: search || '',
      page,
      limit,
    },
    headers: { Authorization: `Bearer ${token}` },
  })

  // Check if response.data exists and has the expected structure
  if (!response.data) {
    throw new Error('No data received from API')
  }

  const apiData = response.data

  // Transform the data items
  const transformedData = Array.isArray(apiData.data)
    ? apiData.data.map((item) => {
        const rawQuantity =
          item.quantityMT !== undefined && item.quantityMT !== null
            ? item.quantityMT
            : item.quantity !== undefined && item.quantity !== null
              ? item.quantity
              : item.totalQuantity !== undefined && item.totalQuantity !== null
                ? item.totalQuantity
                : item.quantityKg !== undefined && item.quantityKg !== null
                  ? item.quantityKg
                  : 0

        const rawBags =
          item.totalBags !== undefined && item.totalBags !== null
            ? item.totalBags
            : item.totalbags !== undefined && item.totalbags !== null
              ? item.totalbags
              : item.bags !== undefined && item.bags !== null
                ? item.bags
                : item.totalBagsCount !== undefined && item.totalBagsCount !== null
                  ? item.totalBagsCount
                  : 0

        const rawBagSize =
          item.bagSize !== undefined && item.bagSize !== null
            ? item.bagSize
            : item.bagWeight !== undefined && item.bagWeight !== null
              ? item.bagWeight
              : item.bagSizeKg !== undefined && item.bagSizeKg !== null
                ? item.bagSizeKg
                : 0

        const qtyMT = truncateTo3Decimals(rawQuantity)

        return {
          ...item,
          id: item._id, // Keep this for internal selection
          _id: item._id, // Keep both for reference
          createdAt: formatDateToDDMMYYYY(item.createdAt) || '--',
          productId: item.productId || '',
          productName: item.productName || item.name || 'Unknown',
          quantityMT: qtyMT,
          quantity: qtyMT,
          bagSize: rawBagSize,
          totalBags: rawBags,
          totalbags: rawBags,
          bags: rawBags,
        }
      })
    : []

  const total = apiData.totalItems || apiData.total || 0
  const effectiveLimit = limit > 0 ? limit : total || 10

  return {
    data: transformedData,
    total,
    totalPages: apiData.totalPages || Math.ceil(total / effectiveLimit) || 1,
    page: apiData.page || 1,
  }
}

// PATCH Railhead inventory
export const patchRailHeadApi = async (id, data) => {
  const token = Cookies.get('crdnsMaintToken') || TOKEN
  try {
    const response = await axios.patch(
      `${import.meta.env.VITE_API_URL}/api/railhead/update/${id}`,
      data,
      {
        headers: { Authorization: `Bearer ${token}` },
      },
    )

    return response.data
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Update failed')
  }
}

// DELETE Railhead inventory
export const deleteRailHeadApi = async (id) => {
  const token = Cookies.get('crdnsMaintToken') || TOKEN
  try {
    const response = await axios.delete(
      `${import.meta.env.VITE_API_URL}/api/railhead/delete/${id}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      },
    )

    return response.data
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Delete failed')
  }
}

// -------------------------------------------------------------------------------------------------------------

// Tp pass Image Update button

export const patchUpdateAknowledgementApi = async (id, data) => {
  try {
    const response = await axios.patch(
      `${import.meta.env.VITE_API_URL}/api/godown-lorry-receipt/update-acknowledgement-image/${id}`,
      data,
      {
        headers: { Authorization: `Bearer ${TOKEN}` },
      },
    )

    return response.data
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Update failed')
  }
}
