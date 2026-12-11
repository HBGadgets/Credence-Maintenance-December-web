import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CFormInput,
  CModal,
  CModalBody,
  CModalFooter,
  CModalHeader,
  CModalTitle,
  CSpinner,
} from '@coreui/react'
import { ReceiptText, Trash2, Upload, X } from 'lucide-react'
import { FaRegFilePdf } from 'react-icons/fa'
import { PiMicrosoftExcelLogo } from 'react-icons/pi'
import Swal from 'sweetalert2'
import SearchInput from '../../components/SearchInput'
import Table from '../../components/Table'
import usePdfExporter from '../../customhooks/usePdfExporter'
import useExcelExporter from '../../customhooks/useExcelExporter'
import PermissionService from '../../Services/Service'
import {
  deleteVehicleFastagApi,
  getVehicleFastagAllApi,
  uploadVehicleFastagFileApi,
} from '../data/data'

const FasTagReport = () => {
  const { exportToPDF } = usePdfExporter()
  const { exportToExcel } = useExcelExporter()
  const canCreate = PermissionService.hasPermission('masters.fastagReport', 'create')
  const canDelete = PermissionService.hasPermission('masters.fastagReport', 'delete')
  const [searchQuery, setSearchQuery] = useState('')
  const [filterMode, setFilterMode] = useState('date')
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedMonth, setSelectedMonth] = useState('')
  const [fromMonth, setFromMonth] = useState('')
  const [toMonth, setToMonth] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(50)
  const [selectedRowIds, setSelectedRowIds] = useState([])
  const [showDeletePlateModal, setShowDeletePlateModal] = useState(false)
  const [selectedPlates, setSelectedPlates] = useState([])
  const [manualPlatesInput, setManualPlatesInput] = useState('')
  const fileInputRef = useRef(null)
  const queryClient = useQueryClient()

  const today = new Date().toLocaleDateString('en-CA')
  const currentMonth = today.slice(0, 7)

  const getMonthEndDate = (ym) => {
    if (!ym) return ''
    const [year, month] = ym.split('-').map(Number)
    const lastDay = new Date(year, month, 0).getDate()
    const end = `${ym}-${String(lastDay).padStart(2, '0')}`
    return end > today ? today : end
  }

  const dateFilterParams = useMemo(() => {
    if (filterMode === 'date' && selectedDate) {
      return { date: selectedDate, startDate: selectedDate, endDate: selectedDate }
    }
    if (filterMode === 'month' && selectedMonth) {
      return {
        month: selectedMonth,
        startDate: `${selectedMonth}-01`,
        endDate: getMonthEndDate(selectedMonth),
      }
    }
    if (filterMode === 'monthRange' && (fromMonth || toMonth)) {
      const effectiveFrom = fromMonth || toMonth
      const effectiveTo = toMonth || fromMonth
      const [startM, endM] =
        effectiveFrom <= effectiveTo ? [effectiveFrom, effectiveTo] : [effectiveTo, effectiveFrom]
      return {
        startDate: `${startM}-01`,
        endDate: getMonthEndDate(endM),
      }
    }
    return {}
  }, [filterMode, selectedDate, selectedMonth, fromMonth, toMonth, today])

  const {
    data: fastagResponse,
    isLoading,
    isFetching,
  } = useQuery({
    queryKey: ['vehicleFastagAll', currentPage, itemsPerPage, searchQuery, dateFilterParams],
    queryFn: () =>
      getVehicleFastagAllApi({
        page: currentPage,
        limit: itemsPerPage === -1 ? totalCount || 1000000 : itemsPerPage,
        search: searchQuery,
        ...dateFilterParams,
      }),
    keepPreviousData: true,
    staleTime: 0,
  })

  const fastagList = fastagResponse?.rows || []
  const totalCount = fastagResponse?.pagination?.totalCount ?? 0
  const summary = fastagResponse?.summary || { totalCR: 0, totalDR: 0 }

  const formatCurrency = (val) =>
    Number(val || 0).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })

  const uploadMutation = useMutation({
    mutationFn: uploadVehicleFastagFileApi,
    onSuccess: async (res) => {
      await queryClient.invalidateQueries({ queryKey: ['vehicleFastagAll'] })
      Swal.fire({
        icon: 'success',
        title: 'Uploaded Successfully',
        text: res?.message || 'FasTag file uploaded successfully.',
        timer: 1800,
        showConfirmButton: false,
      })
    },
    onError: (err) => {
      Swal.fire({
        icon: 'error',
        title: 'Upload Failed',
        text: err?.response?.data?.message || err?.message || 'Failed to upload FasTag file.',
      })
    },
    onSettled: () => {
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    },
  })

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    uploadMutation.mutate(file)
  }

  const formatDateTime = (value) => {
    if (!value || value === '-') return '-'
    const parsed = new Date(value)
    if (Number.isNaN(parsed.getTime())) return value
    return parsed
      .toLocaleString('en-IN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      })
      .replace(/\b(am|pm)\b/gi, (m) => m.toUpperCase())
  }

  const columns = useMemo(
    () => [
      {
        key: 'transactionDateTime',
        label: 'Transaction Date Time',
        sortable: true,
        render: (row) => (
          <div style={{ minWidth: '175px', whiteSpace: 'nowrap' }}>
            {formatDateTime(row.transactionDateTime)}
          </div>
        ),
      },
      {
        key: 'processedDateTime',
        label: 'Processed Date Time',
        sortable: true,
        render: (row) => (
          <div style={{ minWidth: '175px', whiteSpace: 'nowrap' }}>
            {formatDateTime(row.processedDateTime)}
          </div>
        ),
      },
      { key: 'licencePlateNo', label: 'Licence Plate No', sortable: true },
      { key: 'tagAccountNo', label: 'Tag Account No.', sortable: true },
      {
        key: 'activity',
        label: 'Activity',
        sortable: true,
        render: (row) => (
          <div style={{ minWidth: '210px', whiteSpace: 'nowrap' }}>{row.activity}</div>
        ),
      },
      { key: 'plazaCode', label: 'Plaza Code', sortable: true },
      {
        key: 'transactionDescription',
        label: 'Transaction Description',
        sortable: true,
        render: (row) => <div style={{ minWidth: '240px' }}>{row.transactionDescription}</div>,
      },
      {
        key: 'uniqueTransactionId',
        label: 'Unique Transaction ID',
        sortable: true,
        render: (row) => (
          <div style={{ minWidth: '180px', whiteSpace: 'nowrap' }}>{row.uniqueTransactionId}</div>
        ),
      },
      { key: 'amountCr', label: 'Amount(CR)', sortable: true },
      { key: 'amountDr', label: 'Amount(DR)', sortable: true },
    ],
    [],
  )

  const deleteMutation = useMutation({
    mutationFn: deleteVehicleFastagApi,
    onSuccess: async (res) => {
      setSelectedRowIds([])
      setShowDeletePlateModal(false)
      setSelectedPlates([])
      setManualPlatesInput('')
      await queryClient.invalidateQueries({ queryKey: ['vehicleFastagAll'] })
      Swal.fire({
        icon: 'success',
        title: 'Deleted Successfully',
        text: res?.message || 'Selected FasTag records deleted successfully.',
        timer: 1800,
        showConfirmButton: false,
      })
    },
    onError: (err) => {
      Swal.fire({
        icon: 'error',
        title: 'Delete Failed',
        text: err?.response?.data?.message || err?.message || 'Failed to delete FasTag records.',
      })
    },
  })

  const availablePlates = useMemo(() => {
    const set = new Set()
    fastagList.forEach((row) => {
      if (row.licencePlateNo && row.licencePlateNo !== '-') {
        set.add(String(row.licencePlateNo).trim())
      }
    })
    return Array.from(set).sort()
  }, [fastagList])

  const handleDeleteSelectedIds = async () => {
    if (!selectedRowIds.length) return
    const result = await Swal.fire({
      title: 'Delete Selected Records?',
      text: `Are you sure you want to delete ${selectedRowIds.length} selected FasTag record(s)?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc3545',
      confirmButtonText: 'Yes, delete',
    })
    if (result.isConfirmed) {
      deleteMutation.mutate({ ids: selectedRowIds })
    }
  }

  const handleDeleteByPlates = async () => {
    const manualList = manualPlatesInput
      .split(/[\s,]+/)
      .map((p) => p.trim())
      .filter(Boolean)
    const licencePlateNos = Array.from(new Set([...selectedPlates, ...manualList]))
    if (!licencePlateNos.length) {
      Swal.fire({
        icon: 'warning',
        title: 'No Plates Selected',
        text: 'Select or enter at least one licence plate number.',
      })
      return
    }
    const result = await Swal.fire({
      title: 'Delete by Licence Plate?',
      text: `Delete all FasTag records for ${licencePlateNos.length} plate(s): ${licencePlateNos.join(', ')}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc3545',
      confirmButtonText: 'Yes, delete',
    })
    if (result.isConfirmed) {
      deleteMutation.mutate({ licencePlateNos })
    }
  }

  const handleExport = (type) => {
    if (!fastagList.length) {
      Swal.fire({
        icon: 'info',
        title: 'No Data',
        text: 'No FasTag records available to export.',
      })
      return
    }

    const exportData = fastagList.map((row) => ({
      ...row,
      transactionDateTime: formatDateTime(row.transactionDateTime),
      processedDateTime: formatDateTime(row.processedDateTime),
    }))

    const exportedTotalCr = fastagList.reduce((sum, row) => sum + (Number(row.amountCr) || 0), 0)
    const exportedTotalDr = fastagList.reduce((sum, row) => sum + (Number(row.amountDr) || 0), 0)

    const exportConfig = {
      title: 'FasTag Report',
      columns,
      data: exportData,
      fileName: 'FasTag_Report',
      totalRow: {
        uniqueTransactionId: 'Total',
        amountCr: formatCurrency(exportedTotalCr),
        amountDr: formatCurrency(exportedTotalDr),
      },
    }

    if (type === 'pdf') {
      exportToPDF(exportConfig)
    } else {
      exportToExcel(exportConfig)
    }
  }

  useEffect(() => {
    setCurrentPage(1)
  }, [searchQuery, filterMode, selectedDate, selectedMonth, fromMonth, toMonth])

  return (
    <div className="container-fluid px-2 px-md-3">
      <CCard className="shadow-sm border-0">
        <CCardHeader className="bg-white border-bottom py-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div className="d-flex align-items-center gap-2">
            <ReceiptText size={20} style={{ color: '#ec7426' }} />
            <h5 className="mb-0 fw-semibold">FasTag Report</h5>
          </div>

          <div className="d-flex flex-wrap align-items-center gap-2">
            <select
              className="form-select form-select-sm"
              style={{ width: 'auto', cursor: 'pointer' }}
              value={filterMode}
              onChange={(e) => {
                setFilterMode(e.target.value)
                setSelectedDate('')
                setSelectedMonth('')
                setFromMonth('')
                setToMonth('')
              }}
            >
              <option value="date">Date</option>
              <option value="month">Month</option>
              <option value="monthRange">Multiple Months</option>
            </select>

            {filterMode === 'date' && (
              <div className="d-flex align-items-center gap-1">
                <input
                  type="date"
                  className="form-control form-control-sm"
                  style={{ width: 'auto' }}
                  max={today}
                  value={selectedDate}
                  onChange={(e) => {
                    const value = e.target.value
                    if (!value || value <= today) {
                      setSelectedDate(value)
                    }
                  }}
                />
                {selectedDate && (
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary p-1 d-flex align-items-center"
                    title="Clear date"
                    onClick={() => setSelectedDate('')}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            )}

            {filterMode === 'month' && (
              <div className="d-flex align-items-center gap-1">
                <input
                  type="month"
                  className="form-control form-control-sm"
                  style={{ width: 'auto' }}
                  max={currentMonth}
                  value={selectedMonth}
                  onChange={(e) => {
                    const value = e.target.value
                    if (!value || value <= currentMonth) {
                      setSelectedMonth(value)
                    }
                  }}
                />
                {selectedMonth && (
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary p-1 d-flex align-items-center"
                    title="Clear month"
                    onClick={() => setSelectedMonth('')}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            )}

            {filterMode === 'monthRange' && (
              <div className="d-flex flex-wrap align-items-center gap-1">
                <input
                  type="month"
                  className="form-control form-control-sm"
                  style={{ width: 'auto' }}
                  max={toMonth || currentMonth}
                  value={fromMonth}
                  title="From month"
                  onChange={(e) => {
                    const value = e.target.value
                    if (!value || value <= currentMonth) {
                      setFromMonth(value)
                    }
                  }}
                />
                <span className="text-muted small">to</span>
                <input
                  type="month"
                  className="form-control form-control-sm"
                  style={{ width: 'auto' }}
                  min={fromMonth || undefined}
                  max={currentMonth}
                  value={toMonth}
                  title="To month"
                  onChange={(e) => {
                    const value = e.target.value
                    if (!value || value <= currentMonth) {
                      setToMonth(value)
                    }
                  }}
                />
                {(fromMonth || toMonth) && (
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary p-1 d-flex align-items-center"
                    title="Clear month range"
                    onClick={() => {
                      setFromMonth('')
                      setToMonth('')
                    }}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            )}

            <SearchInput
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              placeholder="Search FasTag transactions..."
            />

            <CButton
              size="sm"
              color="success"
              variant="outline"
              className="d-flex align-items-center gap-1"
              onClick={() => handleExport('excel')}
              title="Export to Excel"
            >
              <PiMicrosoftExcelLogo size={16} />
              <span>Excel</span>
            </CButton>

            <CButton
              size="sm"
              color="danger"
              variant="outline"
              className="d-flex align-items-center gap-1"
              onClick={() => handleExport('pdf')}
              title="Export to PDF"
            >
              <FaRegFilePdf size={14} />
              <span>PDF</span>
            </CButton>
            {canDelete && selectedRowIds.length > 0 && (
              <CButton
                size="sm"
                color="danger"
                className="d-flex align-items-center gap-1 text-white"
                disabled={deleteMutation.isPending}
                onClick={handleDeleteSelectedIds}
              >
                <Trash2 size={14} />
                <span>Delete Selected ({selectedRowIds.length})</span>
              </CButton>
            )}

            {canDelete && (
              <CButton
                size="sm"
                color="danger"
                variant="outline"
                className="d-flex align-items-center gap-1"
                disabled={deleteMutation.isPending}
                onClick={() => setShowDeletePlateModal(true)}
                title="Delete by Licence Plate Numbers"
              >
                <Trash2 size={14} />
                <span>Delete by Plate</span>
              </CButton>
            )}

            {canCreate && (
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  className="d-none"
                  onChange={handleFileChange}
                />
                <CButton
                  size="sm"
                  color="primary"
                  className="d-flex align-items-center gap-1 text-white"
                  style={{ backgroundColor: '#ec7426', borderColor: '#ec7426' }}
                  disabled={uploadMutation.isPending}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {uploadMutation.isPending ? (
                    <>
                      <CSpinner size="sm" />
                      <span>Uploading...</span>
                    </>
                  ) : (
                    <>
                      <Upload size={15} />
                      <span>Upload</span>
                    </>
                  )}
                </CButton>
              </>
            )}
          </div>
        </CCardHeader>

        <CCardBody>
          <div className="d-flex flex-wrap gap-3 mb-3">
            <div className="px-3 py-2 rounded border bg-light d-flex align-items-center gap-2">
              <span className="text-muted small">Total Records:</span>
              <span className="fw-semibold text-dark">
                {Number(totalCount).toLocaleString('en-IN')}
              </span>
            </div>
            <div className="px-3 py-2 rounded border bg-light d-flex align-items-center gap-2">
              <span className="text-muted small">Total CR:</span>
              <span className="fw-semibold text-success">
                ₹{formatCurrency(summary.totalCR)}
              </span>
            </div>
            <div className="px-3 py-2 rounded border bg-light d-flex align-items-center gap-2">
              <span className="text-muted small">Total DR:</span>
              <span className="fw-semibold text-danger">
                ₹{formatCurrency(summary.totalDR)}
              </span>
            </div>
          </div>

          <Table
            columns={columns}
            filteredData={fastagList}
            currentPage={currentPage}
            itemsPerPage={itemsPerPage}
            setCurrentPage={setCurrentPage}
            setItemsPerPage={setItemsPerPage}
            serverPagination={true}
            totalServerItems={totalCount}
            virtualize={true}
            virtualHeight={520}
            rowHeight={48}
            selectable={canDelete}
            selectedRowIds={selectedRowIds}
            onSelectionChange={setSelectedRowIds}
            isFetching={isLoading || isFetching}
          />
        </CCardBody>
      </CCard>

      <CModal
        visible={showDeletePlateModal}
        onClose={() => setShowDeletePlateModal(false)}
        alignment="center"
      >
        <CModalHeader>
          <CModalTitle>Delete FasTag Records by Licence Plate</CModalTitle>
        </CModalHeader>
        <CModalBody>
          <div className="mb-3">
            <label className="form-label small fw-semibold">
              Enter Licence Plate Numbers (comma or space separated)
            </label>
            <CFormInput
              size="sm"
              placeholder="e.g. MH40BG5625, MH31GD0889"
              value={manualPlatesInput}
              onChange={(e) => setManualPlatesInput(e.target.value)}
            />
          </div>

          {availablePlates.length > 0 && (
            <div>
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="small fw-semibold">
                  Or select from loaded plates ({selectedPlates.length}/{availablePlates.length})
                </span>
                <button
                  type="button"
                  className="btn btn-sm btn-link p-0 text-decoration-none"
                  onClick={() =>
                    setSelectedPlates(
                      selectedPlates.length === availablePlates.length ? [] : availablePlates,
                    )
                  }
                >
                  {selectedPlates.length === availablePlates.length ? 'Clear All' : 'Select All'}
                </button>
              </div>
              <div
                className="border rounded p-2 d-flex flex-wrap gap-2"
                style={{ maxHeight: '180px', overflowY: 'auto' }}
              >
                {availablePlates.map((plate) => {
                  const isChecked = selectedPlates.includes(plate)
                  return (
                    <label
                      key={plate}
                      className={`btn btn-sm ${isChecked ? 'btn-danger text-white' : 'btn-outline-secondary'} mb-0`}
                      style={{ cursor: 'pointer' }}
                    >
                      <input
                        type="checkbox"
                        className="d-none"
                        checked={isChecked}
                        onChange={() =>
                          setSelectedPlates((prev) =>
                            isChecked ? prev.filter((p) => p !== plate) : [...prev, plate],
                          )
                        }
                      />
                      {plate}
                    </label>
                  )
                })}
              </div>
            </div>
          )}
        </CModalBody>
        <CModalFooter>
          <CButton
            color="secondary"
            variant="ghost"
            size="sm"
            onClick={() => setShowDeletePlateModal(false)}
          >
            Cancel
          </CButton>
          <CButton
            color="danger"
            size="sm"
            className="text-white"
            disabled={deleteMutation.isPending}
            onClick={handleDeleteByPlates}
          >
            {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
          </CButton>
        </CModalFooter>
      </CModal>
    </div>
  )
}

export default FasTagReport
