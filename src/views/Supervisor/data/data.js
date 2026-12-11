import axios from 'axios'
import Cookies from 'js-cookie'
import { formatDateToDDMMYYYY } from '../../customhooks/useFormattedDate'
import { useFormattedTime } from '../../customhooks/useFormattedTime'
import { useSplitTimeDate } from '../../customhooks/useSplitTimeDate'

const TOKEN = Cookies.get('crdnsMaintToken')
const TT = Cookies.get('crdnsMaintToken')

// GET API Supervisor See Driver List all

export const getDriverListApi = async (userId = null, TOKEN) => {
  if (!TOKEN) throw new Error('Authentication token not found')

  const query = userId ? `?id=${userId}` : ''
  const { data } = await axios.get(
    `${import.meta.env.VITE_API_URL}/api/attendance/get-remaining-attendence-of-drivers${query}`,
    {
      headers: {
        Authorization: `Bearer ${TOKEN}`,
      },
    },
  )
  console.log('This all drivers list for today mark for present : ', data)

  return data?.data.map((driverlist) => ({
    id: driverlist._id,
    name: driverlist.name,
    contactNumber: driverlist.contactNumber,
    email: driverlist.email,
  }))
}

// API for Mark Attendance From Supervisor (delegates to PUT /edit-by-supervisor/:id?)
export const markAttendanceBySupervisorApi = async (id, customPayload = null) => {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const today = `${year}-${month}-${day}`

  const payload = customPayload || {
    driverId: id,
    date: today,
    status: 'Present',
    punchInTime: '09:30 AM',
    punchOutTime: '06:30 PM',
    supervisorComment: '',
  }
  return editAttendanceBySupervisorApi(null, payload)
}

// --------------------------------------------------------------------------------------------------------------------

// GET API for Leave Request list for supervisor.

export const getLeaveResquestDriverApi = async (userId = null, TOKEN) => {
  const authToken = TOKEN || Cookies.get('crdnsMaintToken')

  if (!authToken) throw new Error('Authentication token not found')

  const query = userId ? `?id=${userId}` : ''
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_URL}/api/leave/get-leaves-for-approval${query}`,
      {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      },
    )
    console.log('This is leave request of Driver : ', response.data)
    return response.data
  } catch (error) {
    console.error('Error:', error.response?.data || error.message)
    throw error
  }
}

// PATCH API for Approved Leave Request.

export const updateLeaveRequestStatus = async (id, status) => {
  try {
    const response = await axios.patch(
      `${import.meta.env.VITE_API_URL}/api/leave/update/${id}`,
      { status }, // Sending status as payload
      {
        headers: {
          Authorization: `Bearer ${TOKEN}`, // Ensure you have the token available
          'Content-Type': 'application/json',
        },
      },
    )

    console.log('Leave Request Updated:', response.data)
    return response.data
  } catch (error) {
    console.error('Error updating leave request:', error.response?.data || error.message)
    throw error
  }
}

// -----------------------------------------------------------------------------------------------------------------------------------

//  GET API FOR Driver Salary List.
export const getDriverSalaryListApiByMonth = async (month, params = {}) => {
  try {
    console.log(`Fetching Driver Salary List for month: ${month}`)
    const token = Cookies.get('crdnsMaintToken') || TOKEN
    const { paginated, ...queryParams } = params && typeof params === 'object' ? params : {}

    const response = await axios.get(
      `${import.meta.env.VITE_API_URL}/api/salary/get-by-month/${month}`,
      {
        params: queryParams,
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    )

    if (!response.data || response.status !== 200) {
      throw new Error('Invalid response from server')
    }

    const resData = response.data
    const rawList = Array.isArray(resData)
      ? resData
      : Array.isArray(resData?.data)
        ? resData.data
        : []

    console.log('Driver Salary List:', resData)

    if (paginated) {
      return {
        data: rawList,
        total: typeof resData?.total === 'number' ? resData.total : rawList.length,
        currentPage:
          typeof resData?.currentPage === 'number'
            ? resData.currentPage
            : Number(queryParams.page) || 1,
        totalPages: typeof resData?.totalPages === 'number' ? resData.totalPages : 1,
      }
    }

    return rawList
  } catch (error) {
    console.error('API Error:', error.response?.data?.message || error.message)
    if (params?.paginated) {
      return { data: [], total: 0, currentPage: 1, totalPages: 1 }
    }
    return [] // Return an empty array to prevent crashes
  }
}

// POST API for Driver Salary.
export const postDriverSalaryApi = async (id, salaryData) => {
  try {
    const token = Cookies.get('crdnsMaintToken') || TT || TOKEN
    const response = await axios.post(
      `${import.meta.env.VITE_API_URL}/api/salary/create/${id}`,
      salaryData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      },
    )

    if (response.data && (response.data.status === false || response.data.success === false)) {
      throw new Error(response.data.message || 'Failed to create salary')
    }

    if (response.status === 201 || response.status === 200) {
      console.log('Driver Salary Created Successfully:', response.data)
      return response.data
    } else {
      throw new Error(`Unexpected response status: ${response.status}`)
    }
  } catch (error) {
    console.error('API Error:', error.response?.data?.message || error.message)

    // Properly throw the error to be caught in parent function
    const err = new Error(error.response?.data?.message || error.message || 'Failed to create salary')
    err.response = error.response // Attach the original response if needed
    throw err
  }
}

// DELETE API for Driver Salary.
export const deleteDriverSalaryApi = async (id) => {
  try {
    const response = await axios.delete(`${import.meta.env.VITE_API_URL}/api/salary/delete/${id}`, {
      headers: {
        Authorization: `Bearer ${TOKEN}`,
      },
    })
  } catch (error) {
    console.error('Error:', error.message?.data || error.message)
    throw error
  }
}

// PATCH API for Driver Salary.

export const patchDriverSalaryApi = async (id, updatedData) => {
  try {
    const token = Cookies.get('crdnsMaintToken') || TOKEN
    const response = await axios.patch(
      `${import.meta.env.VITE_API_URL}/api/salary/update/${id}`,
      updatedData, // Only changed fields
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      },
    )

    if (response.data && (response.data.status === false || response.data.success === false)) {
      throw new Error(response.data.message || 'Update failed')
    }

    if (response.status === 201 || response.status === 200) {
      return response.data
    } else {
      throw new Error(`Unexpected response status: ${response.status}`)
    }
  } catch (error) {
    console.error('API Error:', error.response?.data?.message || error.message)
    throw error
  }
}

// --------------------------------------------------------------------------------------------------------------------------------

// GET API for Trip List.
export const getTripListApi = async (userIdOrParams = null, tokenParam = null, extraParams = {}) => {
  let token = tokenParam
  const params = {}
  let returnPaginated = false

  if (userIdOrParams && typeof userIdOrParams === 'object') {
    const { userId, id, token: t, status, paginated, ...rest } = userIdOrParams
    if (userId || id) params.id = userId || id
    if (status) params.status = status
    if (paginated) returnPaginated = true
    Object.assign(params, rest)
    if (t) token = t
  } else if (typeof userIdOrParams === 'string' && userIdOrParams) {
    params.id = userIdOrParams
  }

  if (extraParams && typeof extraParams === 'object') {
    const { paginated, ...restExtra } = extraParams
    if (paginated) returnPaginated = true
    Object.assign(params, restExtra)
  }

  token = token || Cookies.get('crdnsMaintToken') || TOKEN
  if (!token) throw new Error('Authentication token not found')

  const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/trips/get`, {
    params,
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  const rawList = Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : []

  const sortedData = [...rawList].sort(
    (a, b) => new Date(b.startDate || b.date) - new Date(a.startDate || a.date),
  )

  const mappedData = sortedData.map((TripsList) => {
    const startKM =
      typeof TripsList.startOdometerReading === 'number'
        ? TripsList.startOdometerReading.toFixed(2)
        : 'Trip In-Progress'

    const endKM =
      typeof TripsList.endOdometerReading === 'number'
        ? TripsList.endOdometerReading.toFixed(2)
        : 'Trip In-Progress'

    const rawVehicleId = TripsList.vehicleId || TripsList.vehicle
    const vehicleId =
      typeof rawVehicleId === 'object' && rawVehicleId !== null
        ? rawVehicleId._id || rawVehicleId.id || ''
        : rawVehicleId || ''

    const rawDriverId = TripsList.driverId || TripsList.driver
    const driverId =
      typeof rawDriverId === 'object' && rawDriverId !== null
        ? rawDriverId._id || rawDriverId.id || ''
        : rawDriverId || ''

    const rawCompanyId = TripsList.companyId || TripsList.company
    const companyId =
      typeof rawCompanyId === 'object' && rawCompanyId !== null
        ? rawCompanyId._id || rawCompanyId.id || ''
        : rawCompanyId || ''

    return {
      id: TripsList._id,
      _id: TripsList._id,
      orginalDate: TripsList.startDate || TripsList.date,
      rawStartDate: TripsList.startDate || TripsList.date || null,
      rawEndDate: TripsList.endDate || null,
      date: formatDateToDDMMYYYY(TripsList.startDate || TripsList.date),
      startDate: formatDateToDDMMYYYY(TripsList.startDate || TripsList.date),
      endDate: TripsList.endDate ? formatDateToDDMMYYYY(TripsList.endDate) : 'N/A',
      transportMode: TripsList.transportMode || 'N/A',
      clientName: TripsList.clientName || 'N/A',
      clientNumber: TripsList.clientNumber || 'N/A',
      companyId: companyId,
      companyName: TripsList.companyName || TripsList.companyId?.companyName || 'N/A',
      driverId: driverId,
      driverName: TripsList?.driverId?.name || TripsList.driverName || 'N/A',
      vehicleId: vehicleId,
      vehicleName: TripsList.vehicleName || (typeof rawVehicleId === 'object' ? rawVehicleId?.name : '') || 'N/A',
      startLocation: TripsList.startLocation || 'N/A',
      startOdometerReading: startKM,
      endLocation: TripsList.endLocation || 'N/A',
      endOdometerReading: endKM,
      rawDriverCheckIn: Boolean(TripsList.driverCheckIn),
      driverCheckIn: TripsList.driverCheckIn ? 'Checked In' : 'Not Checked In',
      coastPerKm: TripsList.coastPerKm || '0',
      clientAdvance: TripsList.clientAdvance || '0',
      budgetAllocated: TripsList.budgetAllocated || '0',
      subTripBudgetAllocated: TripsList.subTripBudgetAllocated || '0',
      supervisorId: TripsList.supervisorId,
      spentAmount: TripsList.spentAmount || '0',
      materialType: TripsList.materialType || 'Not Assign',
      status: TripsList.status,
      updatedAt: TripsList.updatedAt,
    }
  })

  if (returnPaginated) {
    return {
      data: mappedData,
      total: typeof data?.total === 'number' ? data.total : mappedData.length,
      currentPage:
        typeof data?.currentPage === 'number' ? data.currentPage : Number(params.page) || 1,
      totalPages: typeof data?.totalPages === 'number' ? data.totalPages : 1,
    }
  }

  return mappedData
}

// POST API for Trip.

export const postTripApi = async (tripData) => {
  try {
    const token = Cookies.get('crdnsMaintToken') || TOKEN
    const response = await axios.post(
      `${import.meta.env.VITE_API_URL}/api/trips/create`,
      tripData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      },
    )

    if (response.status === 201 || response.status === 200) {
      if (
        response.data?.status === false ||
        response.data?.success === false ||
        response.data?.error
      ) {
        const error = new Error(
          response.data?.message || response.data?.error || 'Failed to create trip',
        )
        error.response = response
        throw error
      }
      return response.data
    } else {
      throw new Error(`Unexpected response status: ${response.status}`)
    }
  } catch (error) {
    console.error('API Error:', error.response?.data?.message || error.message)
    throw error
  }
}

// PATCH API for Trip List by ID.

export const patchTripApi = async (id, update) => {
  try {
    const token = Cookies.get('crdnsMaintToken') || TOKEN
    const response = await axios.patch(
      `${import.meta.env.VITE_API_URL}/api/trips/update/${id}`,
      update,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    )
    if (
      response.data?.status === false ||
      response.data?.success === false ||
      response.data?.error
    ) {
      const error = new Error(
        response.data?.message || response.data?.error || 'Failed to update trip',
      )
      error.response = response
      throw error
    }
    console.log('This is Trip Update List by ID : ', response.data)
    return response.data
  } catch (error) {
    console.error('Error:', error.response?.data?.message || error.message)
    throw error
  }
}

// PATCH API for Cancel Completed Trip
export const cancelCompletedTripApi = async (id, payload) => {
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

    if (
      response.data?.status === false ||
      response.data?.success === false ||
      response.data?.error
    ) {
      const error = new Error(
        response.data?.message || response.data?.error || 'Failed to cancel trip',
      )
      error.response = response
      throw error
    }

    console.log('Cancel Completed Trip Response:', response.data)
    return response.data
  } catch (error) {
    console.error('Error in cancel completed trip:', error.response?.data?.message || error.message)
    throw error
  }
}

// DELETE API for Trip List by ID.

export const deleteTripApi = async (id) => {
  try {
    const token = Cookies.get('crdnsMaintToken') || TOKEN
    const response = await axios.delete(`${import.meta.env.VITE_API_URL}/api/trips/delete/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
    console.log('This is Trip Delete List by ID : ', response.data)
    return response.data
  } catch (error) {
    console.error('Error:', error.message?.data || error.message)
    throw error
  }
}

// ---------------------------------------------------------------------------

// Duty Slip Api

export const getDutySlipApi = async (id) => {
  try {
    if (!TOKEN) throw new Error('Authentication token not found')

    const res = await axios.get(
      `${import.meta.env.VITE_API_URL}/api/trips/get-dutySlip-by-trip-id/${id}`,
      {
        headers: {
          Authorization: `Bearer ${TOKEN}`,
        },
      },
    )
    return res.data
  } catch (error) {
    console.error('Error:', error.response?.data || error.message)
    throw error
  }
}

// ---------------------------------------------------------------------------------------------

// SubTripList

export const getSubTripsApi = async (id) => {
  if (!TOKEN) throw new Error('Authentication token not found')

  const { data } = await axios.get(
    `${import.meta.env.VITE_API_URL}/api/trips/get-trip-analytics-by-trip-id/${id}`,
    {
      headers: {
        Authorization: `Bearer ${TOKEN}`,
      },
    },
  )

  const mainTrip = data.trips
  const subTrips = data.subtrip || []

  return {
    mainTrip: {
      id: mainTrip._id,
      driverName: mainTrip?.driverId?.name || '',
      vehicleName: mainTrip.vehicleName,
      startLocation: mainTrip.startLocation,
      endLocation: mainTrip.endLocation,
      date: formatDateToDDMMYYYY(mainTrip.date),
      budgetAllocated: mainTrip.budgetAllocated,
      spentAmount: mainTrip.spentAmount,
      status: mainTrip.status,
      materialType: mainTrip.materialType,
    },
    subTrips: subTrips.map((sub) => ({
      id: sub._id,
      startLocation: sub.startLocation,
      endLocation: sub.endLocation,
      companyName: sub.companyName || '',
      materialType: sub.materialType || '',
      date: formatDateToDDMMYYYY(sub.date),
      orginalDate: sub.date,
      budgetAllocated: sub.budgetAllocated,
      status: sub.status,
    })),
  }
}

// --------------------------------------------------------------------

// Post Subtrip

export const postSubtripApi = async (id, subtripData) => {
  try {
    const response = await axios.post(
      `${import.meta.env.VITE_API_URL}/api/subtrip/create?tripId=${id}`,
      subtripData,
      {
        headers: {
          Authorization: `Bearer ${TOKEN}`,
          'Content-Type': 'application/json',
        },
      },
    )

    if (response.status === 201 || response.status === 200) {
      console.log('Sub trips Created Successfully:', response.data)
      return response.data
    } else {
      throw new Error(`Unexpected response status: ${response.status}`)
    }
  } catch (error) {
    console.error('API Error:', error.response?.data?.message || error.message)

    // Properly throw the error to be caught in parent function
    const err = new Error(error.response?.data?.message || 'Failed to create subtrip')
    err.response = error.response // Attach the original response if needed
    throw err
  }
}

// PATCH subtrip

export const patchSubtripApi = async (id, data) => {
  try {
    if (!TOKEN) throw new Error('Authentication token not found')

    const { data: response } = await axios.patch(
      `${import.meta.env.VITE_API_URL}/api/subtrip/update/${id}`,
      data,
      {
        headers: {
          Authorization: `Bearer ${TOKEN}`,
          'Content-Type': 'application/json',
        },
      },
    )

    return response
  } catch (error) {
    console.error('Update subtrip failed:', error, error.response?.data?.message || error.message)
    throw error
  }
}

// Delete driver expense

export const deleteSubtripApi = async (id) => {
  try {
    if (!TOKEN) throw new Error('Authentication token not found')

    const { data } = await axios.delete(
      `${import.meta.env.VITE_API_URL}/api/subtrip/delete/${id}`,
      {
        headers: {
          Authorization: `Bearer ${TOKEN}`,
        },
      },
    )

    return console.log('error', data.message)
  } catch (error) {
    throw error
  }
}

// ---------------------------------------------------------------------------------------------

// All DailyLog of drives get api

// export const getAllDriverDailyLogbookApi = async () => {
//     if (!TOKEN) throw new Error('Authentication token not found');

//     const { data } = await axios.get(
//         `${import.meta.env.VITE_API_URL}/api/dailylogs/get-all-daily-logs`,
//         {
//             headers: { Authorization: `Bearer ${TOKEN}` },
//         }
//     );

//     console.log("All Vehicle Expenses Data: ", data);

//     const response = data.data || [];
//     console.log("the response is : ", response);

//     // Map the response to desired format
//     return response.map((alldailylog) => ({
//         id: alldailylog._id,
//         originalDate: useSplitTimeDate(alldailylog.startDate) || "N/A",
//         driverName: alldailylog.driverId.name || "Unknown",
//         vehicleName: alldailylog.vehicleName || "N/A",
//         orignalstartDate: alldailylog.startDate,
//         orginalendDate: alldailylog.endDate,
//         startDate: useFormattedTime(alldailylog.startDate) || "Unknown",
//         endDate: useFormattedTime(alldailylog.endDate) || "Unknown",
//         logKM: alldailylog.logKM || "No description",
//         gpsKM: alldailylog.gpsKM || 'No',
//         duration: alldailylog.duration || 'No',
//         signatureId: alldailylog.signatureId || 'No',
//     }));
// };

export const getAllDriverDailyLogbookApi = async () => {
  if (!TOKEN) throw new Error('Authentication token not found')

  const { data } = await axios.get(
    `${import.meta.env.VITE_API_URL}/api/dailylogs/get-all-daily-logs`,
    {
      headers: { Authorization: `Bearer ${TOKEN}` },
    },
  )

  console.log('All Vehicle Expenses Data: ', data)

  const response = data.data || []

  // Just return raw and computed-safe data (no hooks)
  return response.map((alldailylog) => ({
    id: alldailylog._id,
    driverName: alldailylog.driverId?.name || 'Unknown',
    supervisor: alldailylog.driverId?.supervisor || 'Unknown',
    vehicleName: alldailylog.vehicleName || 'N/A',
    originalDate: useSplitTimeDate(alldailylog.startDate) || 'N/A',
    startDate: useFormattedTime(alldailylog.startDate),
    endDate: useFormattedTime(alldailylog.endDate),
    logKM: alldailylog.logKM ?? 'No data',
    gpsKM: alldailylog.gpsKM ?? 'No data',
    duration: alldailylog.duration ?? 'No data',
    signatureId: alldailylog.signatureId ?? 'No',
  }))
}

// Post All dailylog of driver

export const postAllDriverDailyLogbookApi = async (id, alldailylogData) => {
  try {
    const response = await axios.post(
      `${import.meta.env.VITE_API_URL}/api/dailylogs/create?driverId=${id}`,
      alldailylogData,
      {
        headers: {
          Authorization: `Bearer ${TOKEN}`,
          'Content-Type': 'multipart/form-data',
        },
      },
    )

    if (response.status === 201 || response.status === 200) {
      console.log('Daily Log Created Successfully:', response.data)
      return response.data
    } else {
      throw new Error(`Unexpected response status: ${response.status}`)
    }
  } catch (error) {
    console.error('API Error:', error.response?.data?.message || error.message)

    // Properly throw the error to be caught in parent function
    const err = new Error(error.response?.data?.message || 'Failed to create daily log')
    err.response = error.response // Attach the original response if needed
    throw err
  }
}

// PATCH all dailylog of driver by ID

export const patchAllDriverDailyLogbookApi = async (id, data) => {
  try {
    if (!TOKEN) throw new Error('Authentication token not found')

    const { data: response } = await axios.patch(
      `${import.meta.env.VITE_API_URL}/api/dailylogs/update/${id}`,
      data,
      {
        headers: {
          Authorization: `Bearer ${TOKEN}`,
          'Content-Type': 'multipart/form-data',
        },
      },
    )

    return response
  } catch (error) {
    console.error(
      'Update daily logs failed:',
      error,
      error.response?.data?.message || error.message,
    )
    throw error
  }
}

// Delete driver dailylog by ID

export const deleteAllDriverDailyLogbookApi = async (id) => {
  try {
    if (!TOKEN) throw new Error('Authentication token not found')

    const { data } = await axios.delete(
      `${import.meta.env.VITE_API_URL}/api/dailylogs/delete/${id}`,
      {
        headers: {
          Authorization: `Bearer ${TOKEN}`,
        },
      },
    )

    return console.log('done', data.message)
  } catch (error) {
    throw error
  }
}

// view signature image
export const getAllDriverDailyLogbookSign = async (signatureId) => {
  try {
    if (!TOKEN) throw new Error('Authentication token not found')

    const res = await axios.get(
      `${import.meta.env.VITE_API_URL}/api/dailylogs/get-signature-image/${signatureId}`,
      {
        headers: {
          Authorization: `Bearer ${TOKEN}`,
        },
      },
    )
    return res.data
  } catch (error) {
    console.error('Error:', error.response?.data || error.message)
    throw error
  }
}

// -----------------------------------------------------------------------------------------

// Get Api for All Vehicle Inpection List

export const getAllVehicleInpectionApi = async () => {
  if (!TOKEN) throw new Error('Authentication token not found')

  const { data } = await axios.get(
    `${import.meta.env.VITE_API_URL}/api/inspection/get-all-inspection`,
    {
      headers: { Authorization: `Bearer ${TOKEN}` },
    },
  )

  console.log('All Vehicle Inspection Data: ', data)

  const response = data.data || []

  const formatItem = (item) => {
    if (!item) return { status: 'Unknown' }
    return {
      status: item.status ? 'Pass' : 'Fail',
      ...(item.status === false && {
        description: item.description || 'No Issuse in this part',
        image: item.Image || null,
      }),
    }
  }

  return response.map((inspection) => {
    const items = {
      engineOil: formatItem(inspection.engineOil),
      acCollent: formatItem(inspection.acCollent),
      sparkPlug: formatItem(inspection.sparkPlug),
      airFilter: formatItem(inspection.airFilter),
      breakFluid: formatItem(inspection.breakFluid),
      transmissionFluid: formatItem(inspection.transmissionFluid),
      powerStairingFluid: formatItem(inspection.powerStairingFluid),
      windShieldWasherFluid: formatItem(inspection.windShieldWasherFluid),
      tyrePressure: formatItem(inspection.tyrePressure),
      tyreAlignment: formatItem(inspection.tyreAlignment),
      batteryCharge: formatItem(inspection.batteryCharge),
      wiperBlades: formatItem(inspection.wiperBlades),
      suspensionAndStairing: formatItem(inspection.suspensionAndStairing),
      underbody: formatItem(inspection.underbody),
      exaustSystem: formatItem(inspection.exaustSystem),
      warningLights: formatItem(inspection.warningLights),
      headLights: formatItem(inspection.headLights),
      indicator: formatItem(inspection.indicator),
    }

    // Count Pass/Fail
    const values = Object.values(items)
    const inspectionPass = values.filter((item) => item.status === 'Pass').length
    const inspectionFail = values.filter((item) => item.status === 'Fail').length

    return {
      id: inspection._id,
      vehicleId: inspection.vehicleId,
      vehicleName: inspection.vehicleDetails?.name || 'Unknown',
      orignalDate: inspection.createdAt,
      date: useSplitTimeDate(inspection.createdAt),
      driverName: inspection.DriverId?.name || 'Unknown',
      supervisor: inspection.DriverId?.supervisor || 'Unknown',
      startLocation: inspection.tripId?.startLocation || 'N/A',
      endLocation: inspection.tripId?.endLocation || 'N/A',
      status: inspection.tripId?.status || 'N/A',
      inpectionPass: inspectionPass,
      inpectionFail: inspectionFail,
      category: inspection.vehicleDetails?.category || 'N/A',
      items, // raw item details (optional, if needed later)
    }
  })
}

// Post api for All vehicle inpection

export const postAllVehicleInpectionApi = async (vehicleId, formData) => {
  const response = await axios.post(
    `${import.meta.env.VITE_API_URL}/api/inspection/add-inspection?vehicleId=${vehicleId}`,
    formData,
    {
      headers: {
        Authorization: `Bearer ${TOKEN}`,
        'Content-Type': 'multipart/form-data',
      },
    },
  )

  if (response.status === 201 || response.status === 200) {
    console.log('Inspection Log Created Successfully:', response.data)
    return response.data
  } else {
    throw new Error(`Unexpected response status: ${response.status}`)
  }
}

//  Patch api for all vehicle inpection by inpectionId

export const patchAllVehicleInpectionApi = async (id, data) => {
  const { data: response } = await axios.patch(
    `${import.meta.env.VITE_API_URL}/api/inspection/edit-inspection/${id}`,
    data,
    {
      headers: {
        Authorization: `Bearer ${TOKEN}`,
        'Content-Type': 'multipart/form-data',
      },
    },
  )

  return response
}

// Delete vehicle inpection by ID

export const deleteAllVehicleInpectionApi = async (id) => {
  try {
    if (!TOKEN) throw new Error('Authentication token not found')

    const { data } = await axios.delete(
      `${import.meta.env.VITE_API_URL}/api/inspection/delete-inspection/${id}`,
      {
        headers: {
          Authorization: `Bearer ${TOKEN}`,
        },
      },
    )

    return console.log('done', data.message)
  } catch (error) {
    throw error
  }
}

// view inpection image
export const getAllFailInpectionImageApi = async (Image) => {
  try {
    if (!TOKEN) throw new Error('Authentication token not found')

    const res = await axios.get(
      `${import.meta.env.VITE_API_URL}/api/inspection/inspection-image/${Image}`,
      {
        headers: {
          Authorization: `Bearer ${TOKEN}`,
        },
      },
    )
    return res.data
  } catch (error) {
    console.error('Error:', error.response?.data || error.message)
    throw error
  }
}

// --------------------------------------------------------------------------------------------------

//  Get all Vehicle Service odometer List section

export const getAllServiceHistoryApi = async () => {
  try {
    if (!TOKEN) throw new Error('Authentication token not found')

    const response = await axios.get(
      `${import.meta.env.VITE_API_URL}/api/service/get-all-services`,
      {
        headers: { Authorization: `Bearer ${TOKEN}` },
      },
    )

    console.log('All Vehicle Service History Raw Response:', response)

    const data = response.data?.data || []

    const mappedData = data.map((entry) => ({
      id: entry._id,
      vehicleId: entry.vehicleId?._id,
      driverName: entry.driverId?.name || 'N/A',
      supervisor: entry.driverId?.supervisor || 'N/A',
      currentVehicleName: entry.vehicleName || 'N/A',
      date: useSplitTimeDate(entry.date),
      originalDate: entry.date,
      serviceType: entry.serviceType || 'N/A',
      description: entry.description || 'N/A',
      amount: entry.amount || 'N/A',
      paymentMode: entry.paymentMode || 'N/A',
      odometer: entry.lastService || 'N/A',
      nextServiceKm: entry.nextServiceDue || 'N/A',
      location: entry.location || 'N/A',
      serviceImg: entry.serviceImg,
      tripStartLocation: entry.trip?.startLocation || 'N/A',
      tripEndLocation: entry.trip?.endLocation || 'N/A',
      tripStatus: entry.trip?.status || 'N/A',
      shopName: entry.vendor || 'N/A',
      coordinate: entry.coordinate || 'N/A',
    }))

    console.log('Mapped Vehicle Service History Data:', mappedData)

    return mappedData
  } catch (error) {
    console.error('Error fetching service history:', error.message)
    throw error
  }
}

// --------------------------------------------------------------------------------------

// Get all driver attendace api by month

export const getAllDriverAttendenceApi = async ({ queryKey }) => {
  const [_key, { search, page, limit, month, year, filter }] = queryKey

  const token = Cookies.get('crdnsMaintToken') || TOKEN
  if (!token) throw new Error('Authentication token not found')

  const baseUrl = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')
  const formattedMonth = month ? String(month).padStart(2, '0') : undefined
  const formattedYear = year ? String(year) : undefined

  const { data } = await axios.get(
    `${baseUrl}/api/report/driver-attendance-detailed`,
    {
      params: {
        search: search || '',
        page,
        limit,
        month: formattedMonth || month,
        year: formattedYear || year,
        ...(filter ? { filter } : {}),
      },
      headers: { Authorization: `Bearer ${token}` },
    },
  )

  return {
    ...data,
    data: (data.report || []).map((item) => ({
      ...item,
      id: item.driverId || item._id || item.id,
      driverId: item.driverId || item._id || item.id,
      driverName: item.driverName || '-',
      totalDaysInMonth: item.totalDaysInMonth ?? 0,
      daysPassed: item.daysPassed ?? 0,
      totalDays: item.totalDays ?? 0,
      totalMarkedDays: item.totalMarkedDays ?? item.totalMarked ?? 0,
      totalMarked: item.totalMarked ?? item.totalMarkedDays ?? 0,
      notMarkedDays: item.notMarkedDays ?? item.notMarkedCount ?? 0,
      notMarkedCount: item.notMarkedCount ?? item.notMarkedDays ?? 0,
      presentDays: item.presentDays ?? item.presentCount ?? 0,
      presentCount: item.presentCount ?? item.presentDays ?? 0,
      absentDays: item.absentDays ?? item.absentCount ?? 0,
      absentCount: item.absentCount ?? item.absentDays ?? 0,
      leaveDays: item.leaveDays ?? item.leaveCount ?? 0,
      leaveCount: item.leaveCount ?? item.leaveDays ?? 0,
    })),
    total: data.pagination?.totalRecords ?? data.pagination?.total ?? data.total ?? data.count ?? (data.report?.length || 0),
    totalPages: data.pagination?.totalPages ?? data.totalPages ?? 1,
    page: data.pagination?.currentPage ?? data.page ?? page,
  }
}

// Get driver attendance detailed report API (/report/driver-attendance-detailed)
export const getDriverAttendanceDetailedApi = async ({
  month = '09',
  year = '2026',
  all = true,
  search,
  page,
  limit,
} = {}) => {
  const token = Cookies.get('crdnsMaintToken') || TOKEN
  if (!token) throw new Error('Authentication token not found')

  const formattedMonth = String(month).padStart(2, '0')
  const formattedYear = String(year)

  const baseUrl = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')
  const primaryUrl = `${baseUrl}/api/report/driver-attendance-detailed`

  const params = {
    month: formattedMonth,
    year: formattedYear,
    all,
    ...(search ? { search } : {}),
    ...(page ? { page } : {}),
    ...(limit ? { limit } : {}),
  }

  try {
    const { data } = await axios.get(primaryUrl, {
      params,
      headers: { Authorization: `Bearer ${token}` },
    })
    console.log('Driver attendance detailed API response:', data)
    return data
  } catch (err) {
    if (err?.response?.status === 404) {
      const fallbackUrl = `${baseUrl}/report/driver-attendance-detailed`
      const { data } = await axios.get(fallbackUrl, {
        params,
        headers: { Authorization: `Bearer ${token}` },
      })
      console.log('Driver attendance detailed API response (fallback):', data)
      return data
    }
    throw err
  }
}

// PUT API for Edit Attendance by Supervisor
export const editAttendanceBySupervisorApi = async (id, payload) => {
  try {
    const token = Cookies.get('crdnsMaintToken') || TOKEN
    if (!token) throw new Error('Authentication token not found')

    const baseUrl = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')
    const hasValidId = id && !String(id).startsWith('not-marked-')
    const primaryUrl = `${baseUrl}/api/attendance/edit-by-supervisor`

    try {
      const response = await axios.put(primaryUrl, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })
      console.log('Attendance edit by supervisor response:', response.data)
      return response.data
    } catch (primaryErr) {
      if (primaryErr?.response?.status === 404) {
        const fallbackUrl = hasValidId
          ? `${baseUrl}/edit-by-supervisor/${id}`
          : `${baseUrl}/edit-by-supervisor`
        const response = await axios.put(fallbackUrl, payload, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        })
        console.log('Attendance edit by supervisor fallback response:', response.data)
        return response.data
      }
      throw primaryErr
    }
  } catch (error) {
    console.error('Error in editAttendanceBySupervisorApi:', error.response?.data || error.message)
    throw error
  }
}

// GET API for FasTag Report
export const getVehicleFastagAllApi = async ({
  page = 1,
  limit = 10,
  search = '',
  date = '',
  month = '',
  startDate = '',
  endDate = '',
} = {}) => {
  const token = Cookies.get('crdnsMaintToken')
  if (!token) throw new Error('Authentication token not found')

  const params = {
    page,
    limit,
  }
  if (search?.trim()) params.search = search.trim()
  if (date) params.date = date
  if (month) params.month = month
  if (startDate) params.startDate = startDate
  if (endDate) params.endDate = endDate

  const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/vehicle-fastag/all`, {
    params,
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  const rawRows = Array.isArray(data)
    ? data
    : Array.isArray(data?.data)
      ? data.data
      : Array.isArray(data?.records)
        ? data.records
        : Array.isArray(data?.transactions)
          ? data.transactions
          : []

  const rows = rawRows.map((item, idx) => ({
    ...item,
    id: item._id || item.id || idx,
    transactionDateTime:
      item.transactionDateTime ??
      item['Transaction Date Time'] ??
      item.transaction_date_time ??
      '-',
    processedDateTime:
      item.processedDateTime ??
      item['Processed Date Time'] ??
      item.processed_date_time ??
      '-',
    licencePlateNo:
      item.licencePlateNo ??
      item['Licence Plate No'] ??
      item.licensePlateNo ??
      item.vehicleNumber ??
      item.vehicleNo ??
      '-',
    tagAccountNo:
      item.tagAccountNo ?? item['Tag Account No.'] ?? item.tagAccountNumber ?? item.tagId ?? '-',
    activity: item.activity ?? item['Activity'] ?? '-',
    plazaCode: item.plazaCode ?? item['Plaza Code'] ?? item.plaza_code ?? '-',
    transactionDescription:
      item.transactionDescription ??
      item['Transaction Description'] ??
      item.transaction_description ??
      item.description ??
      '-',
    uniqueTransactionId:
      item.uniqueTransactionId ??
      item['Unique Transaction ID'] ??
      item.unique_transaction_id ??
      item.transactionId ??
      '-',
    amountCr: item.amountCr ?? item['Amount(CR)'] ?? item.amountCR ?? item.amount_cr ?? 0,
    amountDr: item.amountDr ?? item['Amount(DR)'] ?? item.amountDR ?? item.amount_dr ?? 0,
  }))

  return {
    rows,
    pagination: {
      page: data?.pagination?.page ?? page,
      limit: data?.pagination?.limit ?? limit,
      totalCount: data?.pagination?.totalCount ?? rows.length,
      totalPages: data?.pagination?.totalPages ?? 1,
    },
    summary: {
      totalCR: data?.summary?.totalCR ?? 0,
      totalDR: data?.summary?.totalDR ?? 0,
    },
  }
}

// POST API for uploading FasTag Excel/CSV file
export const uploadVehicleFastagFileApi = async (file) => {
  const token = Cookies.get('crdnsMaintToken')
  if (!token) throw new Error('Authentication token not found')
  if (!file) throw new Error('Please select a file to upload')

  const formData = new FormData()
  formData.append('file', file)

  const { data } = await axios.post(
    `${import.meta.env.VITE_API_URL}/api/vehicle-fastag/upload`,
    formData,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data',
      },
    },
  )

  return data
}

// DELETE API for FasTag records (supports { ids } or { licencePlateNos })
export const deleteVehicleFastagApi = async (payload) => {
  const token = Cookies.get('crdnsMaintToken')
  if (!token) throw new Error('Authentication token not found')

  const config = {
    data: payload,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  }

  try {
    const { data } = await axios.delete(
      `${import.meta.env.VITE_API_URL}/api/vehicle-fastag/delete`,
      config,
    )
    return data
  } catch (err) {
    if (err?.response?.status === 404) {
      const { data } = await axios.delete(
        `${import.meta.env.VITE_API_URL}/api/vehicle-fastag`,
        config,
      )
      return data
    }
    throw err
  }
}
