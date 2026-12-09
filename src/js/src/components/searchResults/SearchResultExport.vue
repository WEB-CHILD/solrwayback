<template>
  <div>
    <div v-if="configs.exportOptions.warcAllowed === 'true' || configs.exportOptions.csvAllowed === 'true' || configs.exportOptions.zipAllowed === 'true'" class="downloadSearchResultDropdown">
      <div class="downloadSearchResultButton">
        See available export options
      </div>
      <a v-if="configs.exportOptions.warcAllowed === 'true'" class="exportButton" :href="exportToWARC()">
        WARC export
      </a>
      <a v-if="configs.exportOptions.warcAllowed === 'true'" class="exportButton" :href="exportToWARCGZ()">
        WARC.GZ export
      </a>
      <a v-if="configs.exportOptions.warcAllowed === 'true'" class="exportButton" :href="exportToExtendedWARC()">
        expanded WARC export
      </a>
      <a v-if="configs.exportOptions.warcAllowed === 'true'" class="exportButton" :href="exportToExtendedWARCGZ()">
        expanded WARC.GZ export
      </a>
      <button v-if="configs.exportOptions.csvAllowed === 'true'" class="exportButton" @click="toggleCsvExportOptions()">
        CSV/JSON/JSONL export
      </button>
      <a v-if="configs.exportOptions.zipAllowed === 'true'" class="exportButton" :href="exportToZip()">
        Zip content export
      </a>
    </div>
    <div v-if="csvExportOpen" class="csvExportOptions">
      <div class="csvExportContent">
        <button class="closeButton" @click="toggleCsvExportOptions()">
          ✕ 
        </button>

        <div class="exportTopRow">
          <div class="exportContent exportIntro">
            <h2>CSV/JSON/JSONL EXPORT</h2>
            <p>Click a field under <em>Available fields</em> to add it to the export. Click the ✕ on a selected field to remove it again.</p>
            <p>
              The order of the selected fields is the column order of the export. Drag a selected field to a new position,
              or use the ‹ › arrows on it.
            </p>
          </div>

          <div class="exportContent exportFormatOptions">
            <div class="csvExportOptionHeader">
              <h4>Format</h4>
            </div>
            <div class="exportRadioRow">
              <span>
                <input id="export-csv"
                       v-model="exportOptions.format"
                       type="radio"
                       value="csv">
                <label for="export-csv">CSV</label>
              </span>
              <span>
                <input id="export-json"
                       v-model="exportOptions.format"
                       type="radio"
                       value="json">
                <label for="export-json">JSON</label>
              </span>
              <span>
                <input id="export-jsonl"
                       v-model="exportOptions.format"
                       type="radio"
                       value="jsonl">
                <label for="export-jsonl">JSONL</label>
              </span>
            </div>
            <div class="csvExportOptionHeader">
              <h4>Other</h4>
            </div>
            <div class="exportRadioRow">
              <span>
                <input id="export-gzip"
                       v-model="exportOptions.gzip"
                       type="checkbox"
                       true-value="true"
                       false-value="false">
                <label for="export-gzip">Gzip</label>
              </span>
              <span>
                <input id="export-flatten"
                       v-model="exportOptions.flatten" 
                       type="checkbox"
                       true-value="true"
                       false-value="false">
                <label for="export-flatten">Flatten <span class="buttonExplanation" title="Flatten will split multivalue fields into single values and add as many new lines to the export. Using with 'content' field selected can cause very large exports.">[ ? ]</span></label>
              </span>
            </div>
          </div>

          <div class="exportContent exportDownload">
            <a v-if="selectedArray.length > 0" :href="exportToCSV()" class="downloadButton">
              Download ({{ selectedArray.length }} {{ selectedArray.length === 1 ? 'field' : 'fields' }})
            </a>
            <span v-else class="downloadButton disabled" title="Select at least one field to export">
              Download
            </span>
          </div>
        </div>

        <div class="exportContent exportFieldSection">
          <div class="exportFieldSectionHeader">
            <h2>Selected fields <span class="exportFieldCount">{{ selectedArray.length }}</span></h2>
            <button class="exportSelectAll" :disabled="selectedArray.length === 0" @click="deselectAllFields()">
              Remove all
            </button>
          </div>
          <div v-if="selectedArray.length === 0" class="exportFieldEmpty">
            No fields selected. Click a field below to add it.
          </div>
          <div v-else class="exportFieldGrid">
            <div v-for="(item, index) in selectedArray"
                 :key="'selected-' + item"
                 :class="['exportFieldTile', 'selected', { dragging: dragIndex === index, dragOver: dragOverIndex === index && dragIndex !== index }]"
                 draggable="true"
                 @dragstart="onDragStart(index, $event)"
                 @dragover.prevent="onDragOver(index)"
                 @dragleave="onDragLeave(index)"
                 @drop.prevent="onDrop(index)"
                 @dragend="onDragEnd()">
              <span class="exportFieldOrder">{{ index + 1 }}</span>
              <span class="exportFieldName">{{ item }}</span>
              <span v-if="describeField(item)" class="exportFieldTooltip" role="tooltip">{{ describeField(item) }}</span>
              <span class="exportFieldActions">
                <button title="Move left" :disabled="index === 0" @click="moveSelected(index, -1)">‹</button>
                <button title="Move right" :disabled="index === selectedArray.length - 1" @click="moveSelected(index, 1)">›</button>
                <button title="Remove" class="remove" @click="deselectField(index)">✕</button>
              </span>
            </div>
          </div>
        </div>

        <div class="exportContent exportFieldSection">
          <div class="exportFieldSectionHeader">
            <h2>Available fields <span class="exportFieldCount">{{ nonSelectedArray.length }}</span></h2>
            <input v-model="fieldFilter" class="exportFieldFilter" type="text" placeholder="Filter fields...">
            <button class="exportSelectAll" :disabled="nonSelectedArray.length === 0" @click="selectAllFields()">
              Select all
            </button>
          </div>
          <div v-if="filteredNonSelected.length === 0" class="exportFieldEmpty">
            {{ nonSelectedArray.length === 0 ? 'All fields are selected.' : 'No fields match the filter.' }}
          </div>
          <div v-else class="exportFieldGrid">
            <button v-for="item in filteredNonSelected" :key="'available-' + item" class="exportFieldTile available" @click="selectField(item)">
              <span class="exportFieldName">{{ item }}</span>
              <span v-if="describeField(item)" class="exportFieldTooltip" role="tooltip">{{ describeField(item) }}</span>
              <span class="exportFieldAdd">+</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script>

import { mapStores } from 'pinia'
import { useSearchStore } from '../../store/search.store'
import { getExportFieldDescription } from '../../configs/exportFieldDescriptions'

export default {
  name: 'SearchResultExport',
  props: {
    configs: {
      type: Object,
      required: true
    },
  },
  data () {
    return {  
      zipExportOpen:false,
      csvExportOpen:false,
      selectedArray:[],
      nonSelectedArray:[],
      fieldFilter:'',
      dragIndex:null,
      dragOverIndex:null,
      exportOptions: {
        grouping:'',
        flatten:false,
        format:'csv',
        gzip:false
      }
    }
  },
  computed: {
    // ...mapState({
    //   query: state => state.Search.query,
    //   searchAppliedFacets: state => state.Search.searchAppliedFacets,
    //   solrSettings: state => state.Search.solrSettings
    // })
    ...mapStores(useSearchStore),
    allFields() {
      return this.configs.exportOptions.csvFields.replace(/ /g, '').split(',').filter((field, index, fields) => field !== '' && fields.indexOf(field) === index)
    },
    filteredNonSelected() {
      const filter = this.fieldFilter.trim().toLowerCase()
      return filter ? this.nonSelectedArray.filter(field => field.toLowerCase().includes(filter)) : this.nonSelectedArray
    }
  },
  mounted () {
    this.resetFieldSelection()
    this.exportOptions.grouping = this.searchStore.solrSettings.grouping ? 'url_norm' : this.searchStore.solrSettings.grouping
  },
  methods: {
    exportToWARC() {
     return this.searchStore.searchAppliedFacets ? 
      `${this.returnExportUrl()}warc?query=${encodeURIComponent(this.searchStore.query)}${this.getEncodedAppliedFacets(this.searchStore.searchAppliedFacets).join('')}`:
      `${this.returnExportUrl()}warc?query=${encodeURIComponent(this.searchStore.query)}`
    },
    exportToExtendedWARC() {
      return this.searchStore.searchAppliedFacets ? 
      `${this.returnExportUrl()}warcExpanded?query=${encodeURIComponent(this.searchStore.query)}${this.getEncodedAppliedFacets(this.searchStore.searchAppliedFacets).join('')}`:
      `${this.returnExportUrl()}warcExpanded?query=${encodeURIComponent(this.searchStore.query)}`
    },
    exportToWARCGZ() {
      return this.searchStore.searchAppliedFacets ? 
      `${this.returnExportUrl()}warc?gzip=true&query=${encodeURIComponent(this.searchStore.query)}${this.getEncodedAppliedFacets(this.searchStore.searchAppliedFacets).join('')}` :
      `${this.returnExportUrl()}warc?gzip=true&query=${encodeURIComponent(this.searchStore.query)}`
    },
    exportToExtendedWARCGZ() {
      return this.searchStore.searchAppliedFacets ? 
      `${this.returnExportUrl()}warcExpanded?gzip=true&query=${encodeURIComponent(this.searchStore.query)}${this.getEncodedAppliedFacets(this.searchStore.searchAppliedFacets).join('')}`:
      `${this.returnExportUrl()}warcExpanded?gzip=true&query=${encodeURIComponent(this.searchStore.query)}`
    },
    exportToCSV() {
      let fields = this.selectedArray.join(',')
      const groupFieldParam =  this.exportOptions.grouping ? `&groupfield=${this.exportOptions.grouping}` : ''
      return this.searchStore.searchAppliedFacets ? 
      `${this.returnExportUrl()}fields?query=${encodeURIComponent(this.searchStore.query)}${this.getEncodedAppliedFacets(this.searchStore.searchAppliedFacets).join('')}&fields=${encodeURIComponent(fields)}${groupFieldParam}&flatten=${this.exportOptions.flatten}&format=${this.exportOptions.format}&gzip=${this.exportOptions.gzip}` :
      `${this.returnExportUrl()}fields?query=${encodeURIComponent(this.searchStore.query)}&fields=${encodeURIComponent(fields)}${groupFieldParam}&flatten=${this.exportOptions.flatten}&format=${this.exportOptions.format}&gzip=${this.exportOptions.gzip}`
    },
    exportToZip() {
         return `${this.returnExportUrl()}zip?query=${encodeURIComponent(this.searchStore.query)}${this.getEncodedAppliedFacets(this.searchStore.searchAppliedFacets).join('')}`
    },
    returnExportUrl() {
      return this.configs.playbackConfig.solrwaybackBaseURL + 'services/export/'
    },
    toggleCsvExportOptions() {
      this.csvExportOpen = !this.csvExportOpen
      if(this.csvExportOpen === false) {
        this.fieldFilter = ''
        this.onDragEnd()
        this.resetFieldSelection()
      }
    },
    selectAllFields() {
      this.selectedArray = this.selectedArray.concat(this.nonSelectedArray)
      this.nonSelectedArray = []
      this.fieldFilter = ''
    },
    deselectAllFields() {
      // Return everything to the available grid, keeping the configured field order.
      this.selectedArray = []
      this.nonSelectedArray = [...this.allFields]
    },
    selectField(item) {
      this.nonSelectedArray = this.nonSelectedArray.filter(field => field !== item)
      this.selectedArray.push(item)
    },
    deselectField(index) {
      this.selectedArray.splice(index, 1)
      // Put the field back at its configured position among the available fields.
      const selected = new Set(this.selectedArray)
      this.nonSelectedArray = this.allFields.filter(field => !selected.has(field))
    },
    /** Moves a selected field one step left (offset -1) or right (offset 1) in the export order. */
    moveSelected(index, offset) {
      const target = index + offset
      if (target < 0 || target >= this.selectedArray.length) {
        return
      }
      const [item] = this.selectedArray.splice(index, 1)
      this.selectedArray.splice(target, 0, item)
    },
    /** Remembers which selected field the user started dragging. */
    onDragStart(index, event) {
      this.dragIndex = index
      event.dataTransfer.effectAllowed = 'move'
      // Firefox requires data to be set for the drag to start.
      event.dataTransfer.setData('text/plain', this.selectedArray[index])
    },
    /** Marks the field currently dragged over, so the drop position is highlighted. */
    onDragOver(index) {
      if (this.dragIndex !== null) {
        this.dragOverIndex = index
      }
    },
    /** Removes the drop highlight when the dragged field leaves a tile. */
    onDragLeave(index) {
      if (this.dragOverIndex === index) {
        this.dragOverIndex = null
      }
    },
    /** Moves the dragged field to the position it was dropped on. */
    onDrop(index) {
      if (this.dragIndex !== null && this.dragIndex !== index) {
        const [item] = this.selectedArray.splice(this.dragIndex, 1)
        this.selectedArray.splice(index, 0, item)
      }
      this.onDragEnd()
    },
    /** Clears the drag state when a drag finishes or is cancelled. */
    onDragEnd() {
      this.dragIndex = null
      this.dragOverIndex = null
    },
    /** Restores the default selected and available fields. */
    resetFieldSelection() {
      // The first 9 configured fields are selected by default.
      this.selectedArray = this.allFields.slice(0, 9)
      this.nonSelectedArray = this.allFields.slice(9)
    },
    /** Returns the hover description for a field (empty if none is known). */
    describeField(field) {
      return getExportFieldDescription(field)
    },
    toggleZipExportOptions() {
      this.zipExportOpen = !this.zipExportOpen
      if(this.zipExportOpen === false) {
      }
    },
    getEncodedAppliedFacets(appliedFacets) {
      return appliedFacets.map(facet => 
     `&fq=${encodeURIComponent(facet.slice(facet.indexOf('=') + 1))}`
     )
    }
  },
}
</script>