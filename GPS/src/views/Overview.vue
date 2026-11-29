<template>
  <div
    class="ts-web-main-frame"
    :class="{ 'ts-fullscreen-map': isMapExpanded, 'ts-show-map-labels': sceneSettings.showMapDeviceLabels }"
    @click="closeFloatingMenus"
  >
    <!-- TOP HEADER BAR (Exact TrackSolid Pro #3b7aff 60px navbar) -->
    <header v-show="!isMapExpanded" class="ts-navbar-header" @click.stop>
      <div class="ts-logo-box" @click="switchTopNav('Monitor'); selectAccount('all')">
        <img class="ts-left-mouldings" :src="assetUrl('tracksolid-ui/left-mouldings.png')" alt="" />
        <img class="ts-right-mouldings" :src="assetUrl('tracksolid-ui/right-mouldings.png')" alt="" />
        <img class="ts-logo-pro" :src="assetUrl('awa-branding/logo-dark.svg')" alt="AWA FLEET GUARDS" />
      </div>

      <ul class="ts-navbar-list">
        <li
          v-for="nav in tsTopNavItems"
          :key="nav.key"
          :class="{ 'active-nav': activeTopNav === nav.key }"
          @click="switchTopNav(nav.key)"
        >
          <span class="iconfont" :class="nav.icon"></span>
          <span>{{ nav.label }}</span>
        </li>
      </ul>

      <!-- Global Quick Device Search Button & Popover -->
      <div class="ts-global-search-anchor">
        <button
          type="button"
          class="ts-advanced-search iconfont icon-search"
          title="Quick Device Search (IMEI / Name / Model)"
          @click.stop="toggleGlobalSearchPopover"
        ></button>

        <div v-if="showGlobalSearchPopover" class="ts-top-popover ts-global-search-pop" @click.stop>
          <div class="ts-pop-head">
            <strong>Global Device Lookup</strong>
            <button type="button" class="ts-pop-close" @click="showGlobalSearchPopover = false">×</button>
          </div>
          <input
            ref="globalSearchInputRef"
            v-model="globalSearchQuery"
            type="text"
            class="ts-modal-input"
            placeholder="Search across all accounts by Name, IMEI, or Model..."
          />
          <div class="ts-global-results">
            <div
              v-for="v in globalSearchResults"
              :key="v.key"
              class="ts-global-hit"
              @click="jumpToVehicleFromAnywhere(v)"
            >
              <div>
                <strong>{{ v.name }}</strong>
                <small>{{ v.imei }} · {{ v.accountName }}</small>
              </div>
              <span class="ts-hit-badge" :class="getVehicleStateClass(v)">{{ getDrawerStateTitle(v) }}</span>
            </div>
            <div v-if="globalSearchResults.length === 0" class="ts-pop-empty">No matching devices</div>
          </div>
        </div>
      </div>

      <div class="ts-navbar-account-info">
        <!-- Notifications Bell Popover -->
        <div class="ts-nav-anchor">
          <div class="ts-nav-item" title="Status Notifications" @click.stop="toggleBellPopover">
            <span class="iconfont icon-smallbell"></span>
            <span v-if="derivedAlertItems.length > 0" class="ts-bell-dot"></span>
          </div>
          <div v-if="showBellPopover" class="ts-top-popover ts-bell-pop" @click.stop>
            <div class="ts-alarm-option-tab">
              <span class="ts-alarm-tab" :class="{ active: bellTab === 'events' }" @click="bellTab = 'events'">Events</span>
              <span class="ts-alarm-sep">|</span>
              <span class="ts-alarm-tab" :class="{ active: bellTab === 'messages' }" @click="bellTab = 'messages'">Messages</span>
            </div>
            <div v-if="bellTab === 'events'" class="ts-global-results">
              <div
                v-for="al in derivedAlertItems.slice(0, 5)"
                :key="al.id"
                class="ts-global-hit"
                @click="jumpToVehicleFromAnywhere(al.vehicle); showBellPopover = false"
              >
                <div>
                  <strong>{{ al.vehicle.name }} : {{ al.tag }}</strong>
                  <small>{{ al.time }}</small>
                </div>
              </div>
              <div v-if="derivedAlertItems.length === 0" class="ts-pop-empty">No events</div>
            </div>
            <div v-else class="ts-pop-empty" style="padding:18px 10px;">
              No system messages (cloud message center requires write/WS API)
            </div>
            <div class="ts-alarm-more-foot">
              <button type="button" class="ts-link-btn" @click="openAlertsRailFromBell">View more</button>
            </div>
          </div>
        </div>

        <div class="ts-nav-item ts-coin-item" title="Credits balance (Read-only)">
          <span class="iconfont icon-coin"></span>
          <span class="ts-coin-num">0</span>
        </div>

        <!-- User Account Dropdown Menu -->
        <div class="ts-nav-anchor">
          <div class="ts-nav-item ts-user-dropdown" @click.stop="toggleUserMenuPopover">
            <span>{{ getAccountDisplayName('fox.co', 'fox.co') }}</span>
            <span class="iconfont icon-dropdown"></span>
          </div>
          <div v-if="showUserMenuPopover" class="ts-top-popover ts-user-menu-pop" @click.stop>
            <button type="button" class="ts-menu-row" @click="openGlobalSettingsPage('profile'); showUserMenuPopover = false">
              <i class="iconfont icon-setting"></i>
              <span>Personal Settings</span>
            </button>
            <button type="button" class="ts-menu-row" @click="openDashboardSettingsDrawer(); showUserMenuPopover = false">
              <i class="iconfont icon-configure"></i>
              <span>Dashboard setting</span>
            </button>
            <button type="button" class="ts-menu-row" @click="openGlobalSettingsPage('messages'); showUserMenuPopover = false">
              <i class="iconfont icon-messages"></i>
              <span>Message Center ({{ derivedAlertItems.length }})</span>
            </button>
            <button type="button" class="ts-menu-row" @click="openAccountEditModal('fox.co'); showUserMenuPopover = false">
              <i class="iconfont icon-edits"></i>
              <span>Account Information</span>
            </button>
            <button type="button" class="ts-menu-row disabled" disabled title="Read-only gateway: Mail Push settings not exposed">
              <i class="iconfont icon-messages"></i>
              <span>Mail Push Setting</span>
            </button>
            <button type="button" class="ts-menu-row disabled" disabled title="Read-only gateway: GPRS command management not exposed">
              <i class="iconfont icon-command1"></i>
              <span>Commands Management</span>
            </button>
            <button type="button" class="ts-menu-row" @click="openGlobalSettingsPage('help'); showUserMenuPopover = false">
              <i class="iconfont icon-help"></i>
              <span>Help</span>
            </button>
            <button type="button" class="ts-menu-row" @click="exitToHostPortal(); showUserMenuPopover = false">
              <i class="iconfont icon-logout"></i>
              <span>Exit System</span>
            </button>
          </div>
        </div>
      </div>
    </header>

    <!-- =====================================================================
         VIEW 1: APPROVED MONITOR WORKSPACE (v-show keeps Leaflet alive 100%)
         ===================================================================== -->
    <main
      v-show="activeTopNav === 'Monitor'"
      class="ts-monitor-body gps-map-app fleet-layout"
      :class="{ 'fleet-expanded': isMapExpanded }"
    >
      <!-- FAR-LEFT VERTICAL NAVIGATION RAIL (Objects / Alerts / Tracks / Multi-track / Scene) -->
      <nav v-show="!isMapExpanded" class="ts-left-rail" aria-label="Monitor modules">
        <button
          v-for="item in tsLeftRailItems"
          :key="item.key"
          type="button"
          class="ts-rail-item"
          :class="{ active: activeLeftRail === item.key }"
          @click="handleLeftRailClick(item.key)"
        >
          <span class="ts-rail-icon-wrap">
            <i class="iconfont" :class="item.icon"></i>
          </span>
          <span class="ts-rail-label">{{ item.label }}</span>
        </button>
      </nav>

      <!-- LEFT RAIL MODULE A: OBJECTS (Approved Dual Account List + Device List) -->
      <div
        v-show="!isMapExpanded && !isDevicePanelCollapsed && activeLeftRail === 'Objects'"
        class="ts-left-panels-card"
      >
        <!-- COLUMN 1: ACCOUNT LIST -->
        <aside v-show="!isAccountPanelCollapsed" class="ts-account-col fleet-sidebar fleet-account-sidebar">
          <div class="ts-col-header">
            <span class="ts-col-title">Account List</span>
          </div>

          <div class="ts-account-search-row">
            <div class="ts-input-wrap ts-customer-input">
              <input
                v-model="accountSearch"
                type="text"
                placeholder="Please enter the customer name"
              />
              <i class="iconfont icon-search ts-input-suffix"></i>
            </div>
            <button
              type="button"
              class="ts-export-btn"
              title="Export device list (CSV)"
              @click="exportCustomerVehiclesCsv"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M12 4v11m0 0l-4-4m4 4l4-4" />
                <path d="M5 15v4h14v-4" />
              </svg>
            </button>
          </div>

          <div class="ts-account-tree-scroll">
            <!-- Root Account: fox.co -->
            <div
              class="ts-tree-row ts-tree-parent"
              :class="{ active: selectedAccount === 'all' }"
              @click="selectFoxRootAccount"
            >
              <span
                class="ts-tree-caret"
                :class="{ collapsed: !accountParentExpanded }"
                @click.stop="accountParentExpanded = !accountParentExpanded"
              >▾</span>
              <i class="iconfont icon-account ts-acc-icon gold"></i>
              <span class="ts-tree-label">{{ getAccountDisplayName('fox.co', 'fox.co') }}({{ foxRootStatsLabel }})</span>
              <span class="ts-tree-actions" @click.stop>
                <button
                  type="button"
                  class="ts-tree-act-btn"
                  title="Account Details / Edit"
                  @click="openAccountEditModal('fox.co')"
                >
                  <i class="iconfont icon-edits"></i>
                </button>
              </span>
            </div>

            <!-- 10 Child Accounts -->
            <div v-if="accountParentExpanded || accountSearch.trim()" class="ts-tree-children">
              <div
                v-for="account in orderedFilteredAccounts"
                :key="account.target"
                class="ts-tree-row ts-tree-child"
                :class="{ active: selectedAccount === account.target }"
                @click="selectAccount(account.target)"
              >
                <i
                  class="iconfont icon-account ts-acc-icon"
                  :class="account.target === 'cam.fox' ? 'gold' : 'blue'"
                ></i>
                <span class="ts-tree-label">{{ getAccountDisplayName(account.target, account.name) }}({{ formatAccountCountPair(account.target) }})</span>
                <span class="ts-tree-actions" @click.stop>
                  <button
                    type="button"
                    class="ts-tree-act-btn"
                    title="Edit Account"
                    @click="openAccountEditModal(account.target)"
                  >
                    <i class="iconfont icon-edits"></i>
                  </button>
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            class="ts-mid-collapse-btn"
            title="Collapse Account List"
            @click="toggleAccountPanel"
          >
            <span>◀</span>
          </button>
        </aside>

        <button
          v-if="isAccountPanelCollapsed"
          type="button"
          class="ts-mid-expand-btn"
          title="Expand Account List"
          @click="toggleAccountPanel"
        >
          <span>▶</span>
        </button>

        <!-- COLUMN 2: SELECTED ACCOUNT DEVICE & GROUP PANEL -->
        <aside class="ts-device-col fleet-sidebar fleet-vehicle-sidebar">
          <div class="ts-col-header">
            <span class="ts-col-title">{{ currentDevicePanelTitle }}</span>
          </div>

          <div class="ts-device-search-row">
            <div class="ts-input-wrap">
              <input
                ref="deviceSearchInputRef"
                v-model="vehicleSearch"
                type="text"
                placeholder="Please enter the device name or IMEI"
              />
              <button
                v-if="vehicleSearch"
                type="button"
                class="ts-clear-input-btn"
                title="Clear search"
                @click="vehicleSearch = ''"
              >×</button>
              <i v-else class="iconfont icon-search ts-input-suffix"></i>
            </div>
          </div>

          <div class="ts-add-group-row">
            <button type="button" class="ts-add-group-btn" @click="openAddGroupModal">
              <i class="iconfont icon-adds"></i>
              <span>Add group</span>
            </button>
          </div>

          <!-- Status Counters & Tools Row -->
          <div class="ts-status-toolbar">
            <div class="ts-status-tabs">
              <button
                type="button"
                class="ts-stat-pill"
                :class="{ active: statusTab === 'all' }"
                title="All devices"
                @click="statusTab = 'all'"
              >
                <span class="ts-stat-all-txt">All</span>
                <span>{{ sidebarVehicles.length }}</span>
              </button>

              <button
                type="button"
                class="ts-stat-pill stat-online"
                :class="{ active: statusTab === 'online' }"
                title="Online"
                @click="statusTab = statusTab === 'online' ? 'all' : 'online'"
              >
                <i class="iconfont icon-moves"></i>
                <span>{{ onlineVehiclesCount }}</span>
              </button>

              <button
                type="button"
                class="ts-stat-pill stat-fav"
                :class="{ active: statusTab === 'favorites' }"
                title="Following"
                @click="statusTab = statusTab === 'favorites' ? 'all' : 'favorites'"
              >
                <i class="iconfont icon-heart"></i>
                <span>{{ favoriteVehiclesCount }}</span>
              </button>

              <button
                type="button"
                class="ts-stat-pill stat-offline"
                :class="{ active: statusTab === 'offline' }"
                title="Offline"
                @click="statusTab = statusTab === 'offline' ? 'all' : 'offline'"
              >
                <i class="iconfont icon-offlines"></i>
                <span>{{ offlineVehiclesCount }}</span>
              </button>
            </div>

            <div class="ts-list-tools">
              <button
                type="button"
                class="ts-tool-icon"
                :title="areAllFilteredHidden ? 'Show all on map' : 'Hide all on map'"
                @click="toggleAllDisplayedVisibility"
              >
                <i class="iconfont" :class="areAllFilteredHidden ? 'icon-hides' : 'icon-eyes'"></i>
              </button>

              <!-- Filter Funnel Popover Anchor -->
              <div class="ts-inline-pop-anchor" @click.stop>
                <button
                  type="button"
                  class="ts-tool-icon"
                  :class="{ active: hasActiveAdvancedFilters }"
                  title="Filter devices"
                  @click="showFilterPopover = !showFilterPopover; showSortPopover = false"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M3 4h18l-7 8.5V19l-4 2v-8.5L3 4z" />
                  </svg>
                </button>
                <div v-if="showFilterPopover" class="ts-mini-popover ts-filter-popover">
                  <div class="ts-mini-pop-title">Filter Devices</div>
                  <label class="ts-mini-field">
                    <span>Movement State</span>
                    <select v-model="advFilterState">
                      <option value="all">All States</option>
                      <option value="online">Moving (Online)</option>
                      <option value="parking">Static / Parked</option>
                      <option value="idling">Idling (ACC ON)</option>
                      <option value="offline">Offline</option>
                    </select>
                  </label>
                  <label class="ts-mini-field">
                    <span>Vehicle Icon Type</span>
                    <select v-model="advFilterIcon">
                      <option value="all">All Icon Types</option>
                      <option value="truck">Truck</option>
                      <option value="bus">Bus</option>
                      <option value="schoolBus">School Bus</option>
                      <option value="automobile">Car (Automobile)</option>
                      <option value="pickup">Pickup</option>
                      <option value="taxi">Taxi</option>
                      <option value="policeCar">Police Car</option>
                      <option value="tricycle">Tricycle</option>
                    </select>
                  </label>
                  <label class="ts-mini-field">
                    <span>Map Visibility</span>
                    <select v-model="advFilterVisibility">
                      <option value="all">All</option>
                      <option value="visible">Visible on Map</option>
                      <option value="hidden">Hidden from Map</option>
                    </select>
                  </label>
                  <div class="ts-mini-pop-actions">
                    <button type="button" class="ts-btn-ghost" @click="resetAdvancedFilters">Reset</button>
                    <button type="button" class="ts-btn-primary" @click="showFilterPopover = false">Done</button>
                  </div>
                </div>
              </div>

              <!-- Sort Menu Popover Anchor -->
              <div class="ts-inline-pop-anchor" @click.stop>
                <button
                  type="button"
                  class="ts-tool-icon"
                  title="Sort devices"
                  @click="showSortPopover = !showSortPopover; showFilterPopover = false"
                >
                  <i class="iconfont" :class="sortAsc ? 'icon-icon_24_devicelist_order' : 'icon-icon_24_devicelist_inverted'"></i>
                </button>
                <div v-if="showSortPopover" class="ts-mini-popover ts-sort-popover">
                  <div class="ts-mini-pop-title">Sort By</div>
                  <button type="button" class="ts-menu-row" :class="{ active: sortMode === 'name-asc' }" @click="applySortMode('name-asc')">Name (A → Z)</button>
                  <button type="button" class="ts-menu-row" :class="{ active: sortMode === 'name-desc' }" @click="applySortMode('name-desc')">Name (Z → A)</button>
                  <button type="button" class="ts-menu-row" :class="{ active: sortMode === 'speed-desc' }" @click="applySortMode('speed-desc')">Speed (High → Low)</button>
                  <button type="button" class="ts-menu-row" :class="{ active: sortMode === 'time-desc' }" @click="applySortMode('time-desc')">Last Update (Newest)</button>
                </div>
              </div>

              <button
                type="button"
                class="ts-tool-icon"
                title="Refresh live locations"
                @click="selectAccount(selectedAccount)"
              >
                <i class="iconfont icon-refreshs"></i>
              </button>
            </div>
          </div>

          <!-- Group Accordions (Default group + any user-created custom groups) -->
          <div class="ts-group-container">
            <div class="ts-devices-scroll fleet-vehicle-list">
              <div v-for="grp in groupedDisplayedVehicles" :key="grp.id" class="ts-group-block">
                <div class="ts-group-header" @click="toggleGroupExpand(grp.id)">
                  <div class="ts-group-left">
                    <i class="iconfont icon-dropdown-down ts-group-chevron" :class="{ collapsed: !isGroupExpanded(grp.id) }"></i>
                    <span>{{ grp.name }}({{ grp.vehicles.length }})</span>
                  </div>
                  <div class="ts-group-right" @click.stop>
                    <button
                      type="button"
                      class="ts-tool-icon"
                      title="Show / Hide group on map"
                      @click="toggleGroupMapVisibility(grp)"
                    >
                      <i class="iconfont" :class="isWholeGroupHidden(grp) ? 'icon-hides' : 'icon-eyes'"></i>
                    </button>
                    <div class="ts-inline-pop-anchor">
                      <button
                        type="button"
                        class="ts-tool-icon"
                        title="Group actions"
                        @click.stop="openGroupMenuId = openGroupMenuId === grp.id ? null : grp.id; openDeviceMenuKey = null"
                      >
                        <i class="iconfont icon-more"></i>
                      </button>
                      <div v-if="openGroupMenuId === grp.id" class="ts-mini-popover ts-row-menu" @click.stop>
                        <button type="button" class="ts-menu-row" @click="exportVehiclesSubsetCsv(grp.vehicles, grp.name); openGroupMenuId = null">Export Group CSV</button>
                        <button v-if="!grp.isDefault" type="button" class="ts-menu-row" @click="renameCustomGroup(grp); openGroupMenuId = null">Rename Group</button>
                        <button v-if="!grp.isDefault" type="button" class="ts-menu-row danger" @click="deleteCustomGroup(grp.id); openGroupMenuId = null">Delete Group</button>
                      </div>
                    </div>
                  </div>
                </div>

                <div v-show="isGroupExpanded(grp.id)">
                  <article
                    v-for="vehicle in grp.vehicles"
                    :key="vehicle.key"
                    class="ts-devices-item"
                    @click="selectFleetVehicle(vehicle)"
                  >
                    <div
                      class="ts-device-cont"
                      :class="[
                        getVehicleStateClass(vehicle),
                        { active: selectedFleetVehicle && selectedFleetVehicle.key === vehicle.key }
                      ]"
                    >
                      <div class="ts-device-lefticon">
                        <i class="iconfont" :class="getDeviceIconClass(vehicle)"></i>
                      </div>

                      <div class="ts-device-center">
                        <div class="ts-device-top">
                          <span class="ts-device-name" :title="vehicle.name">{{ vehicle.name }}</span>
                          <span class="ts-devices-statetime">{{ getVehicleStatLabel(vehicle) }}</span>
                        </div>
                        <div class="ts-device-time">{{ getVehicleGpsTime(vehicle) }}</div>
                        <div class="ts-device-foot">
                          <div class="ts-foot-spacer"></div>
                          <div class="ts-device-menu" @click.stop>
                            <button
                              type="button"
                              class="ts-card-btn ts-follow-btn"
                              :class="{ 'is-follow': isFleetFavorite(vehicle) }"
                              :title="isFleetFavorite(vehicle) ? 'Cancel follow' : 'Follow'"
                              @click="toggleFleetFavorite(vehicle)"
                            >
                              <i class="iconfont icon-heart"></i>
                            </button>
                            <button
                              type="button"
                              class="ts-card-btn"
                              title="Edit Device"
                              @click="openDeviceEditModal(vehicle)"
                            >
                              <i class="iconfont icon-edits"></i>
                            </button>
                            <button
                              type="button"
                              class="ts-card-btn"
                              title="Locate on map"
                              @click="locateFleetVehicle(vehicle)"
                            >
                              <i class="iconfont icon-positionings"></i>
                            </button>
                            <button
                              type="button"
                              class="ts-card-btn ts-eye-btn"
                              :class="{ 'is-disabled': isFleetVehicleHidden(vehicle) }"
                              :title="isFleetVehicleHidden(vehicle) ? 'Display on map' : 'Hide from map'"
                              @click="toggleFleetVehicleVisibility(vehicle)"
                            >
                              <i class="iconfont" :class="isFleetVehicleHidden(vehicle) ? 'icon-hides' : 'icon-eyes'"></i>
                            </button>
                          </div>
                        </div>
                      </div>

                      <!-- Device Row Three-Dots Context Menu -->
                      <div class="ts-device-right ts-inline-pop-anchor" @click.stop>
                        <button
                          type="button"
                          class="ts-card-btn"
                          title="More actions"
                          @click="openDeviceMenuKey = openDeviceMenuKey === vehicle.key ? null : vehicle.key; openGroupMenuId = null"
                        >
                          <i class="iconfont icon-more"></i>
                        </button>
                        <div v-if="openDeviceMenuKey === vehicle.key" class="ts-mini-popover ts-row-menu">
                          <button type="button" class="ts-menu-row" @click="openMoveGroupDialog(vehicle); openDeviceMenuKey = null">
                            <i class="iconfont icon-movegroup"></i><span>Move to group</span>
                          </button>
                          <button type="button" class="ts-menu-row" @click="openTrackForVehicle(vehicle); openDeviceMenuKey = null">
                            <i class="iconfont icon-track"></i><span>Track</span>
                          </button>
                          <button type="button" class="ts-menu-row" @click="locateFleetVehicle(vehicle); openDeviceMenuKey = null">
                            <i class="iconfont icon-positionings"></i><span>Locate</span>
                          </button>
                          <button type="button" class="ts-menu-row" @click="openDeviceEditModal(vehicle); openDeviceMenuKey = null">
                            <i class="iconfont icon-edits"></i><span>Edit</span>
                          </button>
                          <button type="button" class="ts-menu-row" @click="openShareModal(vehicle); openDeviceMenuKey = null">
                            <i class="iconfont icon-calendar"></i><span>Common Addresses / Share</span>
                          </button>
                          <button type="button" class="ts-menu-row disabled" disabled title="Read-only API gateway — GPRS command endpoint not enabled">
                            <i class="iconfont icon-directive"></i><span>Command</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                </div>
              </div>

              <p v-if="displayedVehicles.length === 0" class="ts-empty-state">No devices match current filter</p>
            </div>
          </div>
        </aside>
      </div>

      <!-- LEFT RAIL MODULE B: ALERTS / EXCEPTIONS PANEL -->
      <aside
        v-show="!isMapExpanded && !isDevicePanelCollapsed && activeLeftRail === 'Alerts'"
        class="ts-left-panels-card ts-single-rail-panel"
      >
        <div class="ts-col-header">
          <span class="ts-col-title">Fleet Exceptions ({{ derivedAlertItems.length }})</span>
          <button type="button" class="ts-link-btn" @click="activeLeftRail = 'Objects'">Back to Objects</button>
        </div>
        <div class="ts-rail-notice">
          Real-time status exceptions computed from live telemetry. Historical cloud push alarms (<code>jimi.push.device.alarm.list</code>) are not exposed by the read-only backend API.
        </div>
        <div class="ts-rail-filter-bar">
          <button type="button" class="ts-stat-pill" :class="{ active: alertFilterType === 'all' }" @click="alertFilterType = 'all'">All ({{ derivedAlertItems.length }})</button>
          <button type="button" class="ts-stat-pill" :class="{ active: alertFilterType === 'offline' }" @click="alertFilterType = 'offline'">Offline</button>
          <button type="button" class="ts-stat-pill" :class="{ active: alertFilterType === 'signal' }" @click="alertFilterType = 'signal'">Weak Signal</button>
          <button type="button" class="ts-stat-pill" :class="{ active: alertFilterType === 'expired' }" @click="alertFilterType = 'expired'">Expiration</button>
        </div>
        <div class="ts-devices-scroll" style="padding: 0 12px 12px;">
          <div
            v-for="al in filteredAlertItems"
            :key="al.id"
            class="ts-alert-card"
            @click="selectFleetVehicle(al.vehicle)"
          >
            <div class="ts-alert-top">
              <strong>{{ al.vehicle.name }}</strong>
              <span class="ts-hit-badge" :class="al.badgeClass">{{ al.tag }}</span>
            </div>
            <div class="ts-alert-sub">{{ al.reason }}</div>
            <div class="ts-alert-meta">{{ al.vehicle.accountName }} · {{ al.vehicle.imei }} · {{ al.time }}</div>
          </div>
        </div>
      </aside>

      <!-- LEFT RAIL MODULE C: TRACKS PANEL -->
      <aside
        v-show="!isMapExpanded && !isDevicePanelCollapsed && activeLeftRail === 'Tracks'"
        class="ts-left-panels-card ts-single-rail-panel"
      >
        <div class="ts-col-header">
          <span class="ts-col-title">Tracks & Session Trail</span>
          <button type="button" class="ts-link-btn" @click="activeLeftRail = 'Objects'">Back</button>
        </div>
        <div class="ts-rail-body-pad">
          <label class="ts-mini-field">
            <span>Select Vehicle</span>
            <select v-model="trackTargetKey" @change="renderSessionTrackOnMap">
              <option value="">-- Choose a vehicle --</option>
              <option v-for="v in sidebarVehicles" :key="v.key" :value="v.key">{{ v.name }} ({{ v.imei }})</option>
            </select>
          </label>

          <div class="ts-rail-notice" style="margin: 10px 0;">
            <strong>API Capability Notice:</strong> Historical server-side playback (<code>jimi.device.track.list</code>) is not configured in <code>server/api/http-server.js</code>. Live GPS positions received during this browser session are recorded below and can be drawn on the map.
          </div>

          <div v-if="trackTargetVehicle" class="ts-detail-card">
            <strong>{{ trackTargetVehicle.name }}</strong>
            <div class="ts-drawer-imei" style="margin-bottom:8px;">Session points recorded: {{ currentSessionTrackPoints.length }}</div>
            <div class="ts-mini-pop-actions">
              <button type="button" class="ts-btn-primary" @click="renderSessionTrackOnMap(true)">Draw & Zoom Session Trail</button>
              <button type="button" class="ts-btn-ghost" @click="clearSessionTrackLayer">Clear Line</button>
            </div>
          </div>
        </div>
      </aside>

      <!-- LEFT RAIL MODULE D: MULTI-TRACK LIVE WATCHLIST -->
      <aside
        v-show="!isMapExpanded && !isDevicePanelCollapsed && activeLeftRail === 'Multi-track'"
        class="ts-left-panels-card ts-single-rail-panel"
      >
        <div class="ts-col-header">
          <span class="ts-col-title">Multi-track Watch ({{ multiTrackKeys.length }})</span>
          <button type="button" class="ts-link-btn" @click="fitMultiTrackVehicles">Fit Selected</button>
        </div>
        <div class="ts-device-search-row">
          <div class="ts-input-wrap">
            <input v-model="multiTrackSearch" type="text" placeholder="Filter vehicles to watch..." />
          </div>
        </div>
        <div class="ts-devices-scroll" style="padding: 0 12px 12px;">
          <div v-if="multiTrackVehicles.length > 0" class="ts-multitrack-watched">
            <div v-for="mv in multiTrackVehicles" :key="'w-' + mv.key" class="ts-alert-card" @click="locateFleetVehicle(mv)">
              <div class="ts-alert-top">
                <strong>{{ mv.name }}</strong>
                <span class="ts-hit-badge" :class="getVehicleStateClass(mv)">{{ getVehicleStatLabel(mv) }}</span>
              </div>
              <div class="ts-alert-meta">{{ mv.accountName }} · {{ getFormattedCoordinates(mv) }}</div>
            </div>
          </div>
          <label v-for="v in multiTrackCandidateVehicles" :key="'c-' + v.key" class="ts-layer-check">
            <input type="checkbox" :value="v.key" v-model="multiTrackKeys" />
            <span>{{ v.name }} <small style="color:#9ba1b6">({{ v.accountName }})</small></span>
          </label>
        </div>
      </aside>

      <!-- LEFT RAIL MODULE E: SCENE SETTING PANEL -->
      <aside
        v-show="!isMapExpanded && !isDevicePanelCollapsed && activeLeftRail === 'Scene'"
        class="ts-left-panels-card ts-single-rail-panel"
      >
        <div class="ts-col-header">
          <span class="ts-col-title">Scene Setting</span>
          <button type="button" class="ts-link-btn" @click="activeLeftRail = 'Objects'">Done</button>
        </div>
        <div class="ts-rail-body-pad">
          <div class="ts-detail-card" style="margin-bottom:10px;">
            <h4 class="ts-card-section-title">Map Display</h4>
            <label class="ts-layer-check">
              <input type="checkbox" v-model="sceneSettings.showMapDeviceLabels" @change="saveSceneSettings" />
              <span>Show Vehicle Name Labels on Hover/Map</span>
            </label>
            <label class="ts-layer-check">
              <input type="checkbox" :checked="showEgyptBorder" @change="toggleOverlayLayer('border')" />
              <span>Egypt National Border</span>
            </label>
            <label class="ts-layer-check">
              <input type="checkbox" :checked="showGovBoundaries" @change="toggleOverlayLayer('govs')" />
              <span>27 Governorate Boundaries</span>
            </label>
            <label class="ts-layer-check">
              <input type="checkbox" :checked="showGovLabels" @change="toggleOverlayLayer('labels')" />
              <span>Arabic Governorate Names</span>
            </label>
          </div>

          <div class="ts-detail-card">
            <h4 class="ts-card-section-title">Base Map & Units</h4>
            <label class="ts-mini-field">
              <span>Base Map Layer</span>
              <select :value="activeBaseMap" @change="setBaseMapLayer($event.target.value)">
                <option value="street">OpenStreetMap (Street)</option>
                <option value="satellite">Esri Earth View (Satellite + Roads)</option>
              </select>
            </label>
            <label class="ts-mini-field" style="margin-top:8px;">
              <span>Distance & Speed Unit</span>
              <select v-model="sceneSettings.distanceUnit" @change="saveSceneSettings">
                <option value="km">Metric (km, km/h)</option>
                <option value="mi">Imperial (mi, mph)</option>
              </select>
            </label>
          </div>
        </div>
      </aside>

      <!-- OUTER SIDEBAR COLLAPSE / EXPAND HANDLE OVER MAP EDGE -->
      <button
        v-show="!isMapExpanded"
        type="button"
        class="ts-outer-collapse-btn"
        :class="{ collapsed: isDevicePanelCollapsed }"
        :title="isDevicePanelCollapsed ? 'Expand panel' : 'Collapse panel'"
        @click="toggleDevicePanel"
      >
        <span>{{ isDevicePanelCollapsed ? '▶' : '◀' }}</span>
      </button>

      <!-- MAP AREA + FLOATING TRACKSOLID CONTROLS + RIGHT VEHICLE DETAILS / DASHBOARD SETTINGS DRAWER -->
      <section class="ts-map-area dashboard-card col-100" :class="{ 'map-expanded': isMapExpanded }">
        <div class="ts-map-viewport map-viewport">
          <!-- Top-Left Floating Address Search + Map Style Switcher -->
          <div class="ts-map-topleft-bar" @click.stop>
            <div class="ts-map-address-box">
              <input
                v-model="mapAddressQuery"
                type="text"
                placeholder="Please enter address, city, or IMEI"
                @keyup.enter="handleAddressSearch"
              />
              <button type="button" class="ts-addr-search-btn" title="Search" @click="handleAddressSearch">
                <i class="iconfont icon-search"></i>
              </button>
            </div>

            <div class="ts-map-layer-select-wrap">
              <button
                type="button"
                class="ts-map-layer-select"
                @click="mapStyleDropdownOpen = !mapStyleDropdownOpen"
              >
                <span>{{ activeBaseMap === 'satellite' ? 'Satellite' : 'Default' }}</span>
                <i class="iconfont icon-dropdown-down"></i>
              </button>

              <div v-if="mapStyleDropdownOpen" class="ts-map-layer-dropdown">
                <div class="ts-layer-group-label">Base Map</div>
                <button
                  type="button"
                  class="ts-layer-opt"
                  :class="{ active: activeBaseMap === 'street' }"
                  @click="setBaseMapLayer('street')"
                >
                  OpenStreetMap (Default)
                </button>
                <button
                  type="button"
                  class="ts-layer-opt"
                  :class="{ active: activeBaseMap === 'satellite' }"
                  @click="setBaseMapLayer('satellite')"
                >
                  Earth View (Esri Satellite)
                </button>
                <div class="ts-layer-divider"></div>
                <div class="ts-layer-group-label">Map Overlays</div>
                <label class="ts-layer-check">
                  <input type="checkbox" :checked="showEgyptBorder" @change="toggleOverlayLayer('border')" />
                  <span>Egypt Border</span>
                </label>
                <label class="ts-layer-check">
                  <input type="checkbox" :checked="showGovBoundaries" @change="toggleOverlayLayer('govs')" />
                  <span>Governorate Boundaries</span>
                </label>
                <label class="ts-layer-check">
                  <input type="checkbox" :checked="showGovLabels" @change="toggleOverlayLayer('labels')" />
                  <span>Arabic Governorate Names</span>
                </label>
              </div>
            </div>
          </div>

          <!-- Top-Right Vertical Floating Map Control Rail (Exact TrackSolid Pro order & functions) -->
          <div class="ts-map-right-controls" :class="{ 'shifted-left': !!(selectedFleetVehicle || showDashboardSettings) }">
            <button
              type="button"
              class="ts-map-ctrl-btn"
              :title="selectedFleetVehicle ? 'Center on selected vehicle' : 'Fit visible vehicles'"
              @click="fitVisibleVehiclesOnMap"
            >
              <i class="iconfont icon-positionings"></i>
            </button>
            <button
              type="button"
              class="ts-map-ctrl-btn is-disabled"
              disabled
              title="POIs unavailable: read-only backend API has no cloud POI endpoint"
            >
              <i class="iconfont icon-pois"></i>
            </button>
            <button
              type="button"
              class="ts-map-ctrl-btn is-disabled"
              disabled
              title="Geofences unavailable: read-only backend API has no cloud Geofence endpoint"
            >
              <i class="iconfont icon-fences"></i>
            </button>
            <button
              type="button"
              class="ts-map-ctrl-btn is-disabled"
              disabled
              title="Marker clustering disabled (all individual vehicle markers shown)"
            >
              <i class="iconfont icon-polymerizations"></i>
            </button>
            <div class="ts-map-toolbox-anchor" @click.stop>
              <button
                type="button"
                class="ts-map-ctrl-btn"
                :class="{ 'is-checked': showMapToolboxPopover || measureModeActive }"
                title="Toolbox"
                @click="showMapToolboxPopover = !showMapToolboxPopover"
              >
                <i class="iconfont icon-toolbox"></i>
              </button>
              <div v-if="showMapToolboxPopover" class="ts-map-toolbox-popper">
                <button
                  type="button"
                  class="ts-map-ctrl-btn"
                  :class="{ 'is-checked': measureModeActive }"
                  title="Measure Distance (click 2+ points on map)"
                  @click="toggleMeasureDistanceMode"
                >
                  <i class="iconfont icon-measures"></i>
                </button>
                <button
                  type="button"
                  class="ts-map-ctrl-btn"
                  :class="{ 'is-checked': sceneSettings.showMapDeviceLabels }"
                  title="Toggle Vehicle Name Labels"
                  @click="sceneSettings.showMapDeviceLabels = !sceneSettings.showMapDeviceLabels; saveSceneSettings()"
                >
                  <i class="iconfont icon-devicename"></i>
                </button>
                <button
                  type="button"
                  class="ts-map-ctrl-btn is-disabled"
                  disabled
                  title="Traffic layer unavailable: requires commercial/Google Traffic API"
                >
                  <i class="iconfont icon-traffics"></i>
                </button>
                <button
                  type="button"
                  class="ts-map-ctrl-btn is-disabled"
                  disabled
                  title="Street View unavailable: requires Google Street View API"
                >
                  <i class="iconfont icon-streetscapes"></i>
                </button>
              </div>
            </div>
            <button
              type="button"
              class="ts-map-ctrl-btn"
              :class="{ 'is-checked': activeBaseMap === 'satellite' }"
              title="Switch Street / Satellite Map"
              @click="setBaseMapLayer(activeBaseMap === 'street' ? 'satellite' : 'street')"
            >
              <i class="iconfont icon-maptypes"></i>
            </button>
            <button
              type="button"
              class="ts-map-ctrl-btn"
              :class="{ 'is-checked': isMapExpanded }"
              :title="isMapExpanded ? 'Exit Fullscreen' : 'Fullscreen'"
              @click="toggleMapExpand"
            >
              <i class="iconfont icon-mapfullscreen"></i>
            </button>

            <div class="ts-map-zoom-box">
              <button type="button" class="ts-zoom-btn" title="Zoom In" @click="zoomIn">+</button>
              <button type="button" class="ts-zoom-btn" title="Zoom Out" @click="zoomOut">−</button>
            </div>
          </div>

          <!-- Bottom-Left Refresh Interval Selector Pill -->
          <div class="ts-refresh-pill" @click.stop="showRefreshMenu = !showRefreshMenu">
            <span>{{ refreshIntervalSec > 0 ? refreshCountdown + 's' : 'Manual' }}</span>
            <i class="iconfont icon-dropdown-down"></i>
            <div v-if="showRefreshMenu" class="ts-mini-popover ts-refresh-pop" @click.stop>
              <button type="button" class="ts-menu-row" :class="{ active: refreshIntervalSec === 15 }" @click="setRefreshInterval(15)">15s</button>
              <button type="button" class="ts-menu-row" :class="{ active: refreshIntervalSec === 30 }" @click="setRefreshInterval(30)">30s (Default)</button>
              <button type="button" class="ts-menu-row" :class="{ active: refreshIntervalSec === 60 }" @click="setRefreshInterval(60)">60s</button>
            </div>
          </div>

          <!-- LEAFLET MAP CONTAINER -->
          <div ref="devicesMapRef" class="leaflet-map-container"></div>

          <!-- RIGHT SLIDE-OVER: DASHBOARD SETTING DRAWER (Exact replica of ts_04_dashboard_settings.png, Per-Account Isolated) -->
          <aside v-if="showDashboardSettings" class="ts-detail-drawer ts-dash-settings-drawer" @click.stop>
            <div class="ts-drawer-header">
              <div class="ts-drawer-title-wrap">
                <strong class="ts-drawer-name">Dashboard setting</strong>
                <span class="ts-drawer-imei">Account: {{ dashboardSettingsTargetLabel }}</span>
              </div>
              <button type="button" class="ts-drawer-close" title="Close" @click="showDashboardSettings = false">
                <i class="iconfont icon-close"></i>
              </button>
            </div>
            <div class="ts-dash-tip-banner">
              <span class="ts-info-badge">i</span>
              <span>This configuration is applied to all device data display under <strong>{{ dashboardSettingsTargetLabel }}</strong></span>
            </div>

            <div class="ts-drawer-body">
              <section
                v-for="(sec, idx) in dashboardDraft"
                :key="sec.id"
                class="ts-dash-sec-block"
              >
                <div class="ts-dash-sec-head">
                  <div class="ts-dash-sec-left">
                    <i
                      class="iconfont icon-dropdown-down ts-group-chevron"
                      :class="{ collapsed: !sec.open }"
                      @click="sec.open = !sec.open"
                    ></i>
                    <input
                      type="checkbox"
                      :checked="isDashSectionAllChecked(sec)"
                      :indeterminate.prop="isDashSectionIndeterminate(sec)"
                      @change="toggleDashSectionAll(sec, $event.target.checked)"
                    />
                    <strong @click="sec.open = !sec.open">{{ sec.title }}</strong>
                  </div>
                  <div class="ts-dash-sec-order">
                    <button type="button" class="ts-order-btn" :disabled="idx === 0" title="Move section up" @click="moveDashSection(idx, -1)">↑</button>
                    <button type="button" class="ts-order-btn" :disabled="idx === dashboardDraft.length - 1" title="Move section down" @click="moveDashSection(idx, 1)">↓</button>
                    <span class="ts-grip-dots" title="Section order">⋮⋮</span>
                  </div>
                </div>

                <div v-show="sec.open" class="ts-dash-fields-list">
                  <label v-for="f in sec.fields" :key="f.key" class="ts-dash-field-item">
                    <input type="checkbox" v-model="f.enabled" @change="syncDashSectionParent(sec)" />
                    <span>{{ f.label }}</span>
                  </label>
                </div>
              </section>
            </div>

            <footer class="ts-dash-footer">
              <button type="button" class="ts-link-btn" @click="resetDashboardDraft">Reset</button>
              <div class="ts-dash-footer-right">
                <button type="button" class="ts-btn-ghost" @click="showDashboardSettings = false">Cancel</button>
                <button type="button" class="ts-btn-primary" @click="saveDashboardSettings">Save</button>
              </div>
            </footer>
          </aside>

          <!-- RIGHT SLIDE-OVER: VEHICLE DETAILS DRAWER (Controlled dynamically per-account by Dashboard Settings!) -->
          <aside v-else-if="selectedFleetVehicle" class="ts-detail-drawer fleet-details-panel" @click.stop>
            <div class="ts-drawer-header">
              <div class="ts-drawer-title-wrap">
                <strong class="ts-drawer-name">{{ selectedFleetVehicle.name }}</strong>
                <span class="ts-drawer-imei">{{ selectedFleetVehicle.imei }} · {{ getAccountDisplayName(selectedFleetVehicle.accountTarget || 'fox.co', selectedFleetVehicle.accountName || 'fox.co') }}</span>
              </div>
              <button type="button" class="ts-drawer-close" title="Close" @click="closeFleetVehicleDetails">
                <i class="iconfont icon-close"></i>
              </button>
            </div>

            <div class="ts-drawer-body">
              <!-- Always-on Movement Status + ACC + Speed Banner -->
              <section class="ts-detail-card ts-status-banner-card">
                <div class="ts-status-banner-left" :class="getVehicleStateClass(selectedFleetVehicle)">
                  <i class="iconfont icon-moves ts-banner-arrow"></i>
                  <strong class="ts-banner-state">{{ getDrawerStateTitle(selectedFleetVehicle) }}</strong>
                  <span class="ts-banner-acc">({{ getDrawerAccText(selectedFleetVehicle) }})</span>
                </div>
                <div class="ts-status-banner-speed">
                  <strong>{{ formatSpeedValue(getVehicleSpeedNum(selectedFleetVehicle)) }}</strong>
                  <span>{{ sceneSettings.distanceUnit === 'mi' ? 'mph' : 'km/h' }}</span>
                </div>
              </section>

              <!-- Dynamic Reorderable Sections from Per-Account Dashboard Settings -->
              <template v-for="sec in activeDashboardSections" :key="sec.id">
                <!-- LOCATION SECTION (Exact TrackSolid Pro: no section header title) -->
                <section v-if="sec.id === 'location'" class="ts-detail-card">
                  <template v-if="isDashFieldEnabled('location', 'address')">
                    <div class="ts-field-label">Address</div>
                    <div class="ts-address-val" dir="auto">
                      {{ getDrawerAddress(selectedFleetVehicle) }}
                    </div>
                  </template>

                  <template v-if="isDashFieldEnabled('location', 'coordinates')">
                    <div class="ts-coord-header">
                      <span class="ts-field-label">Coordinates</span>
                      <label class="ts-unit-switch" @click.prevent="coordDmsMode = !coordDmsMode; saveSceneSettings(false)">
                        <span>Unit switching</span>
                        <span class="ts-switch-track" :class="{ on: coordDmsMode }">
                          <span class="ts-switch-thumb"></span>
                        </span>
                      </label>
                    </div>
                    <div class="ts-coord-val">
                      {{ getFormattedCoordinates(selectedFleetVehicle) }}
                    </div>
                  </template>
                </section>

                <!-- DEVICE SECTION (Exact TrackSolid Pro Device card) -->
                <section v-else-if="sec.id === 'device'" class="ts-detail-card">
                  <h4 class="ts-card-section-title">Device</h4>
                  <div class="ts-kv-list">
                    <div v-if="isDashFieldEnabled('device', 'gnss')" class="ts-kv-row">
                      <span>GNSS</span>
                      <strong>{{ selectedVehicleRawData.posType || 'GPS' }}</strong>
                    </div>
                    <div v-if="isDashFieldEnabled('device', 'satellites')" class="ts-kv-row">
                      <span>Visible satellites</span>
                      <strong>{{ selectedVehicleRawData.gpsNum ?? '-' }}</strong>
                    </div>
                    <div v-if="isDashFieldEnabled('device', 'signal')" class="ts-kv-row">
                      <span>Cellular signal strength</span>
                      <strong class="ts-signal-cell">
                        <span>{{ getSignalLabel(selectedVehicleRawData.gpsSignal) }}</span>
                        <span class="ts-signal-bars" :class="getSignalClass(selectedVehicleRawData.gpsSignal)">
                          <i></i><i></i><i></i><i></i>
                        </span>
                      </strong>
                    </div>
                    <div v-if="isDashFieldEnabled('device', 'camera') && selectedVehicleRawData.cameraStatus" class="ts-kv-row">
                      <span>Camera condition</span>
                      <strong>{{ selectedVehicleRawData.cameraStatus }}</strong>
                    </div>
                    <div v-if="isDashFieldEnabled('device', 'storeCard') && selectedVehicleRawData.sdStatus" class="ts-kv-row">
                      <span>Memory card condition</span>
                      <strong>{{ selectedVehicleRawData.sdStatus }}</strong>
                    </div>
                    <div v-if="isDashFieldEnabled('device', 'lastOnline')" class="ts-kv-row">
                      <span>Last online</span>
                      <strong>{{ getDrawerLastOnline(selectedFleetVehicle) }}</strong>
                    </div>
                    <div v-if="isDashFieldEnabled('device', 'lastFix')" class="ts-kv-row">
                      <span>Last fix</span>
                      <strong>{{ getVehicleGpsTime(selectedFleetVehicle) }}</strong>
                    </div>
                  </div>
                </section>

                <!-- TODAY'S ACTIVITY SECTION (Exact TrackSolid Pro Today's Activity card) -->
                <section v-else-if="sec.id === 'activity'" class="ts-detail-card">
                  <h4 class="ts-card-section-title">Today's Activity</h4>
                  <div class="ts-kv-list">
                    <div v-if="isDashFieldEnabled('activity', 'todayMileage')" class="ts-kv-row">
                      <span>Today's mileage</span>
                      <strong>{{ selectedVehicleRawData.todayMileage != null ? formatMileageDisplay(selectedVehicleRawData.todayMileage) : '-' }}</strong>
                    </div>
                    <div v-if="isDashFieldEnabled('activity', 'oil') && selectedVehicleRawData.oil != null && selectedVehicleRawData.oil !== ''" class="ts-kv-row">
                      <span>Remaining fuel</span>
                      <strong>{{ selectedVehicleRawData.oil }}</strong>
                    </div>
                    <div v-if="isDashFieldEnabled('activity', 'externalVoltage')" class="ts-kv-row">
                      <span>Vehicle battery voltage</span>
                      <strong>{{ formatBatteryVoltageDisplay(selectedVehicleRawData) }}</strong>
                    </div>
                    <div v-if="isDashFieldEnabled('activity', 'battery') && selectedVehicleRawData.electQuantity != null && selectedVehicleRawData.electQuantity !== ''" class="ts-kv-row">
                      <span>Internal battery strength</span>
                      <strong>{{ selectedVehicleRawData.electQuantity }}%</strong>
                    </div>
                    <div v-if="isDashFieldEnabled('activity', 'charging') && selectedVehicleRawData.chargeStatus != null && selectedVehicleRawData.chargeStatus !== ''" class="ts-kv-row">
                      <span>Charging</span>
                      <strong>{{ selectedVehicleRawData.chargeStatus }}</strong>
                    </div>
                  </div>
                </section>

                <!-- VEHICLE SECTION (Exact TrackSolid Pro 9-field Vehicle card) -->
                <section v-else-if="sec.id === 'vehicle'" class="ts-detail-card">
                  <h4 class="ts-card-section-title">Vehicle</h4>
                  <div class="ts-kv-list">
                    <div v-if="isDashFieldEnabled('vehicle', 'driverName')" class="ts-kv-row">
                      <span>Name</span>
                      <strong>{{ selectedDeviceNotes.driverName || selectedDeviceInventory.driverName || '-' }}</strong>
                    </div>
                    <div v-if="isDashFieldEnabled('vehicle', 'contactNumber')" class="ts-kv-row">
                      <span>Phone</span>
                      <strong>{{ selectedDeviceNotes.driverPhone || selectedDeviceInventory.driverPhone || '-' }}</strong>
                    </div>
                    <div v-if="isDashFieldEnabled('vehicle', 'idNumber')" class="ts-kv-row">
                      <span>ID</span>
                      <strong>{{ selectedDeviceInventory.idNumber || '-' }}</strong>
                    </div>
                    <div v-if="isDashFieldEnabled('vehicle', 'vehicleBrand')" class="ts-kv-row">
                      <span>Make</span>
                      <strong>{{ selectedDeviceInventory.vehicleBrand || '-' }}</strong>
                    </div>
                    <div v-if="isDashFieldEnabled('vehicle', 'vehicleModel')" class="ts-kv-row">
                      <span>Model</span>
                      <strong>{{ selectedDeviceInventory.mcType || selectedVehicleRawData.mcType || '-' }}</strong>
                    </div>
                    <div v-if="isDashFieldEnabled('vehicle', 'plateNO')" class="ts-kv-row">
                      <span>License plate</span>
                      <strong>{{ selectedDeviceNotes.plateNumber || selectedDeviceInventory.vehicleNumber || '-' }}</strong>
                    </div>
                    <div v-if="isDashFieldEnabled('vehicle', 'vin')" class="ts-kv-row">
                      <span>VIN</span>
                      <strong>{{ selectedDeviceNotes.vin || selectedDeviceInventory.carFrame || '-' }}</strong>
                    </div>
                    <div v-if="isDashFieldEnabled('vehicle', 'sn')" class="ts-kv-row">
                      <span>SN</span>
                      <strong>{{ selectedDeviceInventory.sn || selectedDeviceInventory.sim || '-' }}</strong>
                    </div>
                    <div v-if="isDashFieldEnabled('vehicle', 'mileage')" class="ts-kv-row">
                      <span>Device accumulated mileage</span>
                      <strong>{{ formatMileageDisplay(selectedVehicleRawData.currentMileage) }}</strong>
                    </div>
                    <div v-if="isDashFieldEnabled('vehicle', 'peopleCounter')" class="ts-kv-row">
                      <span>Passenger flow</span>
                      <strong>{{ selectedVehicleRawData.peopleCounter ?? '-' }}</strong>
                    </div>
                  </div>
                </section>

                <!-- VEHICLE STATUS DATA (OBD/CAN) — shown only if device reports OBD data -->
                <section v-else-if="sec.id === 'vehicleData' && hasVehicleStatusData(selectedVehicleRawData)" class="ts-detail-card">
                  <h4 class="ts-card-section-title">Vehicle status data</h4>
                  <div class="ts-kv-list">
                    <div v-if="isDashFieldEnabled('vehicleData', 'lastUpdate')" class="ts-kv-row">
                      <span>Last update</span>
                      <strong>{{ getVehicleGpsTime(selectedFleetVehicle) }}</strong>
                    </div>
                    <div v-if="isDashFieldEnabled('vehicleData', 'odometer') && selectedVehicleRawData.currentMileage != null" class="ts-kv-row">
                      <span>Odometer reading</span>
                      <strong>{{ formatMileageDisplay(selectedVehicleRawData.currentMileage) }}</strong>
                    </div>
                    <div v-if="isDashFieldEnabled('vehicleData', 'currentSpeed')" class="ts-kv-row">
                      <span>Current Speed</span>
                      <strong>{{ formatSpeedValue(getVehicleSpeedNum(selectedFleetVehicle)) }} {{ sceneSettings.distanceUnit === 'mi' ? 'mph' : 'km/h' }}</strong>
                    </div>
                  </div>
                </section>

                <!-- MORE (Extended Sensors) — shown only if device reports door/temp/AC data -->
                <section v-else-if="sec.id === 'more' && hasExtendedSensorData(selectedVehicleRawData)" class="ts-detail-card">
                  <h4 class="ts-card-section-title">More</h4>
                  <div class="ts-kv-list">
                    <div v-if="isDashFieldEnabled('more', 'humiture') && (selectedVehicleRawData.temp != null || selectedVehicleRawData.humidity != null)" class="ts-kv-row">
                      <span>Temperature and humidity</span>
                      <strong>{{ selectedVehicleRawData.temp ?? '-' }} / {{ selectedVehicleRawData.humidity ?? '-' }}</strong>
                    </div>
                    <div v-if="isDashFieldEnabled('more', 'doorState') && selectedVehicleRawData.doorStatus != null" class="ts-kv-row">
                      <span>Door status</span>
                      <strong>{{ selectedVehicleRawData.doorStatus }}</strong>
                    </div>
                    <div v-if="isDashFieldEnabled('more', 'airConditioner') && selectedVehicleRawData.airConditioner != null" class="ts-kv-row">
                      <span>Air conditioner state</span>
                      <strong>{{ selectedVehicleRawData.airConditioner }}</strong>
                    </div>
                  </div>
                </section>

                <!-- TIRE PRESSURE MONITORING — default unchecked in TrackSolid Pro; shown if explicitly enabled -->
                <section v-else-if="sec.id === 'tirePressure'" class="ts-detail-card">
                  <h4 class="ts-card-section-title">Tire Pressure Monitoring</h4>
                  <div class="ts-kv-list">
                    <div v-if="isDashFieldEnabled('tirePressure', 'tirePressure')" class="ts-kv-row">
                      <span>Tire Pressure Monitoring</span>
                      <strong>{{ selectedVehicleRawData.tirePressure || 'No TPMS sensor data' }}</strong>
                    </div>
                    <div v-if="isDashFieldEnabled('tirePressure', 'tirePressureTime')" class="ts-kv-row">
                      <span>Sync Time</span>
                      <strong>{{ selectedVehicleRawData.tirePressureTime || '-' }}</strong>
                    </div>
                  </div>
                </section>
              </template>
            </div>

            <!-- Sticky Bottom Action Bar (Exact TrackSolid Pro: Live disabled when Offline!) -->
            <footer class="ts-drawer-footer">
              <nav class="ts-drawer-actions" aria-label="Vehicle actions">
                <button
                  type="button"
                  class="ts-act-item"
                  :class="isVehicleOnlineGroup(selectedFleetVehicle) ? 'active' : 'disabled'"
                  :disabled="!isVehicleOnlineGroup(selectedFleetVehicle)"
                  :title="isVehicleOnlineGroup(selectedFleetVehicle) ? 'Center & refresh live position' : 'Live tracking unavailable while device is offline'"
                  @click="locateFleetVehicle(selectedFleetVehicle)"
                >
                  <i class="iconfont icon-positionings"></i>
                  <span>Live</span>
                </button>
                <button type="button" class="ts-act-item" title="Open session track panel" @click="openTrackForVehicle(selectedFleetVehicle)">
                  <i class="iconfont icon-tracks"></i>
                  <span>Tracks</span>
                </button>
                <button type="button" class="ts-act-item" title="Device details & edit" @click="openDeviceEditModal(selectedFleetVehicle)">
                  <i class="iconfont icon-journals"></i>
                  <span>Device</span>
                </button>
                <button type="button" class="ts-act-item disabled" disabled title="Not supported: Read-only backend API (no GPRS command endpoint)">
                  <i class="iconfont icon-directives"></i>
                  <span>Command</span>
                </button>
                <button type="button" class="ts-act-item disabled" disabled title="Not supported: Read-only backend API (device sensor config disabled)">
                  <i class="iconfont icon-configure"></i>
                  <span>Configure</span>
                </button>
                <button type="button" class="ts-act-item" title="Share / copy location" @click="openShareModal(selectedFleetVehicle)">
                  <i class="iconfont icon-shares"></i>
                  <span>Share</span>
                </button>
              </nav>
              <div class="ts-dashboard-btn-row">
                <button type="button" class="ts-dashboard-setting-btn" @click.stop="openDashboardSettingsDrawer">
                  Dashboard setting
                </button>
              </div>
            </footer>
          </aside>
        </div>
      </section>
    </main>

    <!-- =====================================================================
         VIEW 2: DEVICE MANAGEMENT PAGE (Top Nav === 'Device', Real /all-devices)
         ===================================================================== -->
    <section v-if="activeTopNav === 'Device'" class="ts-subpage-wrap">
      <aside class="ts-subpage-tree">
        <div class="ts-col-header"><span class="ts-col-title">Account List</span></div>
        <div class="ts-account-search-row">
          <div class="ts-input-wrap ts-customer-input">
            <input v-model="accountSearch" type="text" placeholder="Please enter the customer name" />
            <i class="iconfont icon-search ts-input-suffix"></i>
          </div>
          <button type="button" class="ts-export-btn" title="Export inventory CSV" @click="exportInventoryCsv">
            <i class="iconfont icon-export"></i>
          </button>
        </div>
        <div class="ts-account-tree-scroll">
          <div class="ts-tree-row ts-tree-parent" :class="{ active: subpageAccountFilter === 'all' }" @click="subpageAccountFilter = 'all'">
            <i class="iconfont icon-account ts-acc-icon gold"></i>
            <span class="ts-tree-label">{{ getAccountDisplayName('fox.co', 'fox.co') }}({{ foxRootStatsLabel }})</span>
          </div>
          <div class="ts-tree-children">
            <div
              v-for="acc in orderedFilteredAccounts"
              :key="'devp-' + acc.target"
              class="ts-tree-row ts-tree-child"
              :class="{ active: subpageAccountFilter === acc.target }"
              @click="subpageAccountFilter = acc.target"
            >
              <i class="iconfont icon-account ts-acc-icon" :class="acc.target === 'cam.fox' ? 'gold' : 'blue'"></i>
              <span class="ts-tree-label">{{ getAccountDisplayName(acc.target, acc.name) }}({{ formatAccountCountPair(acc.target) }})</span>
            </div>
          </div>
        </div>
      </aside>

      <div class="ts-subpage-main">
        <!-- Row 1: Exact TrackSolid Pro Device Search Bar (ts_14_device_management.png) -->
        <div class="ts-subpage-filterbar">
          <input v-model="devPageImeiQuery" type="text" class="ts-modal-input" style="max-width:190px" placeholder="IMEI(Press Enter fo...)" />
          <input v-model="devPageQuery" type="text" class="ts-modal-input" style="max-width:170px" placeholder="Device name" />
          <select v-model="devPageModel" class="ts-modal-input" style="max-width:140px">
            <option value="all">All model</option>
            <option v-for="m in availableDeviceModels" :key="m" :value="m">{{ m }}</option>
          </select>
          <label class="ts-layer-check" style="padding:0 4px;">
            <input type="checkbox" v-model="devPageIncludeSub" />
            <span>Sub-account devices</span>
          </label>
          <button type="button" class="ts-btn-primary" @click="ensureInventoryLoaded(); showToast(`Showing ${filteredInventoryRows.length} matching devices`)">Search</button>
          <button type="button" class="ts-btn-ghost" @click="devPageQuery = ''; devPageImeiQuery = ''; devPageModel = 'all'; devPageIncludeSub = true; subpageAccountFilter = 'all'; selectedDeviceImeis = []">Reset</button>
        </div>

        <!-- Row 2: Exact 3-Column TrackSolid Pro Batch Action Ribbon (ts_14_device_management.png) -->
        <div class="ts-dev-batch-ribbon">
          <div class="ts-batch-col">
            <button type="button" class="ts-batch-btn" disabled title="Cloud write disabled (read-only gateway)">Import device</button>
            <button type="button" class="ts-batch-btn" disabled title="Cloud write disabled (read-only gateway)">Renew</button>
            <button type="button" class="ts-batch-btn" disabled title="Cloud write disabled (read-only gateway)">Sell/move</button>
            <button type="button" class="ts-batch-btn" disabled title="Cloud write disabled (read-only gateway)">Update user expiration</button>
          </div>
          <div class="ts-batch-col">
            <button type="button" class="ts-batch-btn" disabled title="Cloud write disabled (read-only gateway)">Send Command ▾</button>
            <button type="button" class="ts-batch-btn" disabled title="Cloud write disabled (read-only gateway)">Set working mode</button>
            <button type="button" class="ts-batch-btn" disabled title="Cloud write disabled (read-only gateway)">Batch settings ▾</button>
            <button type="button" class="ts-batch-btn" disabled title="Cloud write disabled (read-only gateway)">Bind device</button>
          </div>
          <div class="ts-batch-col">
            <button type="button" class="ts-batch-btn" disabled title="Cloud write disabled (read-only gateway)">Disable</button>
            <button type="button" class="ts-batch-btn" disabled title="Cloud write disabled (read-only gateway)">Enable</button>
            <button type="button" class="ts-batch-btn" disabled title="Cloud write disabled (read-only gateway)">Batch operations ▾</button>
            <button type="button" class="ts-batch-btn active-local" @click="openBatchSetGroupModal">Set group{{ selectedDeviceImeis.length > 0 ? ` (${selectedDeviceImeis.length})` : '' }}</button>
          </div>
        </div>

        <!-- Row 3: Export & Export all right toolbar -->
        <div class="ts-table-export-bar">
          <span style="font-size:12px;color:#6c7a96;">Showing {{ filteredInventoryRows.length }} devices<template v-if="selectedDeviceImeis.length > 0"> · {{ selectedDeviceImeis.length }} selected</template></span>
          <div style="display:flex;gap:6px;">
            <button type="button" class="ts-btn-ghost" @click="exportInventoryCsv"><i class="iconfont icon-export"></i> Export</button>
            <button type="button" class="ts-btn-ghost" @click="exportAllInventoryCsv"><i class="iconfont icon-exportall"></i> Export all</button>
          </div>
        </div>

        <div class="ts-table-scroll">
          <div v-if="inventoryLoading" class="ts-empty-state">Loading real device inventory from backend cache...</div>
          <table v-else class="ts-data-table">
            <thead>
              <tr>
                <th style="width:32px;text-align:center;">
                  <input type="checkbox" :checked="allFilteredDevicesSelected" @change="toggleSelectAllFilteredDevices($event.target.checked)" title="Select all visible devices" />
                </th>
                <th>No.</th>
                <th>Account</th>
                <th>Device name</th>
                <th>IMEI</th>
                <th>Device Model</th>
                <th>Activated time</th>
                <th>Subscription Expiration</th>
                <th>Expiration Date(U)</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, idx) in filteredInventoryRows" :key="row.imei">
                <td style="text-align:center;">
                  <input type="checkbox" :value="row.imei" v-model="selectedDeviceImeis" />
                </td>
                <td>{{ idx + 1 }}</td>
                <td>{{ getAccountDisplayName(row.account, row.accountName) }}</td>
                <td><strong>{{ savedFleetNames[row.imei] || row.deviceName }}</strong></td>
                <td><button type="button" class="ts-link-btn" @click="jumpToImeiOnMap(row.imei)">{{ row.imei }}</button></td>
                <td>{{ row.mcType || '-' }}</td>
                <td>{{ row.activationTime || '-' }}</td>
                <td>{{ row.expiration || '-' }}</td>
                <td>{{ row.expiration || '-' }}</td>
                <td class="ts-table-actions">
                  <button type="button" class="ts-card-btn" title="Edit" @click="openDeviceEditByImei(row)"><i class="iconfont icon-edits"></i></button>
                  <button type="button" class="ts-card-btn" title="Monitor on Map" @click="jumpToImeiOnMap(row.imei)"><i class="iconfont icon-positionings"></i></button>
                  <button type="button" class="ts-card-btn" title="Copy IMEI" @click="copyText(row.imei)"><i class="iconfont icon-copy"></i></button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- =====================================================================
         VIEW 3: ACCOUNT MANAGEMENT PAGE (Top Nav === 'Account', Real /subaccounts)
         ===================================================================== -->
    <section v-if="activeTopNav === 'Account'" class="ts-subpage-wrap">
      <aside class="ts-subpage-tree">
        <div class="ts-col-header"><span class="ts-col-title">Account List</span></div>
        <div class="ts-account-search-row">
          <div class="ts-input-wrap ts-customer-input">
            <input v-model="accountSearch" type="text" placeholder="Please enter the customer name" />
            <i class="iconfont icon-search ts-input-suffix"></i>
          </div>
          <button type="button" class="ts-export-btn" title="Export accounts CSV" @click="exportSubaccountsCsv">
            <i class="iconfont icon-export"></i>
          </button>
        </div>
        <div class="ts-account-tree-scroll">
          <div class="ts-tree-row ts-tree-parent" :class="{ active: accTreeFocus === 'fox.co' }" @click="accTreeFocus = 'fox.co'">
            <i class="iconfont icon-account ts-acc-icon gold"></i>
            <span class="ts-tree-label">{{ getAccountDisplayName('fox.co', 'fox.co') }}({{ foxRootStatsLabel }})</span>
          </div>
          <div class="ts-tree-children">
            <div
              v-for="acc in orderedFilteredAccounts"
              :key="'accp-' + acc.target"
              class="ts-tree-row ts-tree-child"
              :class="{ active: accTreeFocus === acc.target }"
              @click="accTreeFocus = acc.target"
            >
              <i class="iconfont icon-account ts-acc-icon" :class="acc.target === 'cam.fox' ? 'gold' : 'blue'"></i>
              <span class="ts-tree-label">{{ getAccountDisplayName(acc.target, acc.name) }}({{ formatAccountCountPair(acc.target) }})</span>
            </div>
          </div>
        </div>
      </aside>

      <div class="ts-subpage-main">
        <div class="ts-subpage-filterbar">
          <input v-model="accPageQuery" type="text" class="ts-modal-input" style="max-width:220px" placeholder="Customer name / Account" />
          <select v-model="accPageTypeFilter" class="ts-modal-input" style="max-width:150px">
            <option value="all">All Account Types</option>
            <option value="8">Distributor</option>
            <option value="9">End User</option>
          </select>
          <button type="button" class="ts-btn-primary" @click="showToast(`Showing ${filteredSubaccountRows.length} matching account(s)`)">Search</button>
          <button type="button" class="ts-btn-ghost" @click="accPageQuery = ''; accPageTypeFilter = 'all'; accTreeFocus = 'fox.co'">Reset</button>
          <button type="button" class="ts-btn-ghost" disabled title="Cloud account creation disabled (read-only gateway)">+ New Account</button>
          <button type="button" class="ts-btn-ghost" disabled title="Cloud account move disabled (read-only gateway)">Move</button>
          <button type="button" class="ts-btn-ghost" @click="exportSubaccountsCsv">Export CSV</button>
        </div>

        <div class="ts-table-scroll">
          <div v-if="subaccountsLoading" class="ts-empty-state">Loading real sub-accounts from AWA FLEET GUARDS...</div>
          <table v-else class="ts-data-table">
            <thead>
              <tr>
                <th>No.</th>
                <th>Customer Name</th>
                <th>Account</th>
                <th>User ID</th>
                <th>Account Type</th>
                <th>Language</th>
                <th>Devices</th>
                <th>Phone / Email</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(acc, i) in filteredSubaccountRows" :key="acc.account">
                <td>{{ i + 1 }}</td>
                <td>
                  <i class="iconfont icon-account ts-acc-icon" :class="acc.type === 8 ? 'gold' : 'blue'"></i>
                  <strong>{{ getAccountDisplayName(acc.account, acc.name) }}</strong>
                </td>
                <td><code>{{ acc.account }}</code></td>
                <td>{{ acc.userId || '-' }}</td>
                <td>{{ acc.type === 8 ? 'Distributor' : 'End User' }}</td>
                <td>{{ (acc.language || 'en').toUpperCase() }}</td>
                <td><strong>{{ acc.account === 'fox.co' ? allLoadedVehiclesList.length : getAccountVehicleCount(acc.account) }}</strong></td>
                <td>{{ getAccountMergedField(acc.account, 'phone', acc.phone) || '-' }} {{ getAccountMergedField(acc.account, 'email', acc.email) ? ' / ' + getAccountMergedField(acc.account, 'email', acc.email) : '' }}</td>
                <td class="ts-table-actions">
                  <button type="button" class="ts-card-btn" title="Monitor" @click="switchTopNav('Monitor'); acc.account === 'fox.co' ? selectAccount('all') : selectAccount(acc.account)"><i class="iconfont icon-positioning"></i></button>
                  <button type="button" class="ts-card-btn" title="Edit" @click="openAccountEditModal(acc.account)"><i class="iconfont icon-edits"></i></button>
                  <button type="button" class="ts-card-btn" disabled title="Reset Password (Read-only gateway)"><i class="iconfont icon-resrtpasswords" style="opacity:.35"></i></button>
                  <button type="button" class="ts-card-btn" disabled title="Move (Read-only gateway)"><i class="iconfont icon-user-switch" style="opacity:.35"></i></button>
                  <button type="button" class="ts-card-btn" disabled title="Delete (Read-only gateway)"><i class="iconfont icon-deletes" style="opacity:.35"></i></button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- =====================================================================
         VIEW 4: REPORT PAGE (Top Nav === 'Report', Real Live & Inventory Reports)
         ===================================================================== -->
    <section v-if="activeTopNav === 'Report'" class="ts-subpage-wrap" style="padding:0;gap:0;">
      <!-- TrackSolid Report Left Vertical Rail (ts_07_report_menu.png) -->
      <nav class="ts-left-rail">
        <button type="button" class="ts-rail-item" :class="{ active: reportRailTab === 'overview' }" @click="reportRailTab = 'overview'; activeReportTab = 'accounts'">
          <span class="ts-rail-icon-wrap"><i class="iconfont icon-Overview"></i></span>
          <span class="ts-rail-label">Overview</span>
        </button>
        <button type="button" class="ts-rail-item" :class="{ active: reportRailTab === 'my' }" @click="reportRailTab = 'my'">
          <span class="ts-rail-icon-wrap"><i class="iconfont icon-Oreport"></i></span>
          <span class="ts-rail-label">My report</span>
        </button>
        <button type="button" class="ts-rail-item" :class="{ active: reportRailTab === 'auto' }" @click="reportRailTab = 'auto'">
          <span class="ts-rail-icon-wrap"><i class="iconfont icon-a-Autoreport"></i></span>
          <span class="ts-rail-label">Auto report</span>
        </button>
        <button type="button" class="ts-rail-item" :class="{ active: reportRailTab === 'task' }" @click="reportRailTab = 'task'">
          <span class="ts-rail-icon-wrap"><i class="iconfont icon-a-taskcenter"></i></span>
          <span class="ts-rail-label">Task center</span>
        </button>
      </nav>

      <!-- Middle Saved Reports Column (ts_07_report_menu.png) -->
      <aside v-if="reportRailTab === 'overview' || reportRailTab === 'my'" class="ts-subpage-tree" style="margin:8px;width:235px;flex:0 0 235px;">
        <div style="padding:10px 12px;">
          <button type="button" class="ts-btn-primary" style="width:100%;" @click="showAddReportBuilder = !showAddReportBuilder">{{ showAddReportBuilder ? 'Close Builder' : 'Add' }}</button>
        </div>
        <div v-if="showAddReportBuilder" class="ts-detail-card" style="margin:0 10px 10px;padding:10px;">
          <label class="ts-mini-field">
            <span>Report Name</span>
            <input v-model="newReportName" type="text" placeholder="e.g. Moving Fleet Check" />
          </label>
          <label class="ts-mini-field" style="margin-top:6px;">
            <span>Report Type</span>
            <select v-model="newReportType">
              <option value="status">Vehicle Status</option>
              <option value="mileage">Mileage Ranking</option>
              <option value="accounts">Account Summary</option>
              <option value="expiration">Expiration Report</option>
            </select>
          </label>
          <label class="ts-mini-field" style="margin-top:6px;">
            <span>Filter Keyword (optional)</span>
            <input v-model="newReportFilter" type="text" placeholder="Account or vehicle..." />
          </label>
          <button type="button" class="ts-btn-primary" style="width:100%;margin-top:8px;" @click="saveCustomReportCard">Save Report</button>
        </div>
        <div class="ts-account-tree-scroll" style="padding:0 10px 12px;">
          <div class="ts-saved-report-card" :class="{ active: activeReportTab === 'status' && !activeCustomReportId }" @click="activeReportTab = 'status'; activeCustomReportId = null; reportQuery = ''">
            <strong>Vehicle Status</strong>
            <small>Report Type: Daily activity / Vehicle status</small>
            <small>Time range: Live</small>
          </div>
          <div class="ts-saved-report-card" :class="{ active: activeReportTab === 'mileage' && !activeCustomReportId }" @click="activeReportTab = 'mileage'; activeCustomReportId = null; reportQuery = ''">
            <strong>Mileage Ranking</strong>
            <small>Report Type: Daily activity / Mileage</small>
            <small>Time range: Accumulated</small>
          </div>
          <div class="ts-saved-report-card" :class="{ active: activeReportTab === 'accounts' && !activeCustomReportId }" @click="activeReportTab = 'accounts'; activeCustomReportId = null; reportQuery = ''">
            <strong>Account Summary</strong>
            <small>Report Type: Other Reports / Account</small>
            <small>Time range: Live</small>
          </div>
          <div class="ts-saved-report-card" :class="{ active: activeReportTab === 'expiration' && !activeCustomReportId }" @click="activeReportTab = 'expiration'; activeCustomReportId = null; reportQuery = ''">
            <strong>Expiration Report</strong>
            <small>Report Type: Other Reports / Expiration</small>
            <small>Time range: Inventory</small>
          </div>
          <div
            v-for="cr in customSavedReports"
            :key="cr.id"
            class="ts-saved-report-card"
            :class="{ active: activeCustomReportId === cr.id }"
            @click="applyCustomReportCard(cr)"
          >
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <strong>{{ cr.name }}</strong>
              <button type="button" class="ts-pop-close" title="Delete saved report" @click.stop="deleteCustomReportCard(cr.id)">×</button>
            </div>
            <small>Type: {{ cr.type }} · Filter: {{ cr.filter || 'All' }}</small>
          </div>
        </div>
      </aside>

      <div v-if="reportRailTab === 'auto'" class="ts-subpage-main" style="margin:8px;padding:20px;">
        <h3 style="margin:0 0 12px;font-size:16px;color:#2f3b52;">Auto Report (Scheduled Email Delivery)</h3>
        <div class="ts-rail-notice" style="margin-bottom:16px;">
          <strong>Read-only API Limitation:</strong> Scheduled recurring report jobs (daily/weekly automated email exports) require cloud write endpoints not exposed by <code>server/api/http-server.js</code>. You can export any live snapshot immediately below.
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="ts-btn-primary" @click="activeReportTab = 'status'; exportCurrentReportCsv()">Export Vehicle Status CSV</button>
          <button type="button" class="ts-btn-ghost" @click="activeReportTab = 'accounts'; exportCurrentReportCsv()">Export Account Summary CSV</button>
          <button type="button" class="ts-btn-ghost" @click="activeReportTab = 'mileage'; exportCurrentReportCsv()">Export Mileage Ranking CSV</button>
          <button type="button" class="ts-btn-ghost" @click="activeReportTab = 'expiration'; exportCurrentReportCsv()">Export Expiration CSV</button>
        </div>
      </div>

      <div v-else-if="reportRailTab === 'task'" class="ts-subpage-main" style="margin:8px;padding:20px;">
        <div class="ts-subpage-filterbar" style="padding:0 0 12px;">
          <h3 style="margin:0;font-size:16px;color:#2f3b52;">Task Center — Session Export History ({{ exportTaskHistory.length }})</h3>
          <button v-if="exportTaskHistory.length > 0" type="button" class="ts-btn-ghost" @click="exportTaskHistory = []">Clear History</button>
        </div>
        <div class="ts-table-scroll">
          <table class="ts-data-table">
            <thead>
              <tr><th>No.</th><th>File Name</th><th>Rows</th><th>Generated At</th><th>Status</th></tr>
            </thead>
            <tbody>
              <tr v-for="(t, i) in exportTaskHistory" :key="t.id">
                <td>{{ i + 1 }}</td>
                <td><strong>{{ t.filename }}</strong></td>
                <td>{{ t.rows }}</td>
                <td>{{ t.time }}</td>
                <td><span class="ts-hit-badge online">Completed</span></td>
              </tr>
              <tr v-if="exportTaskHistory.length === 0">
                <td colspan="5" class="ts-empty-state">No CSV exports generated in this session yet. Click "Export CSV" on any report or table to record tasks here.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div v-else class="ts-subpage-main" style="margin:8px 8px 8px 0;">
        <div class="ts-subpage-filterbar">
          <h3 style="margin:0;font-size:15px;color:#2f3b52;">{{ reportTabTitle }}</h3>
          <input v-model="reportQuery" type="text" class="ts-modal-input" style="max-width:220px" placeholder="Filter by vehicle, IMEI, or account..." />
          <button type="button" class="ts-btn-primary" @click="exportCurrentReportCsv">Export CSV</button>
          <span class="ts-readonly-pill">Cloud historical trip/fuel endpoints unavailable on read-only API</span>
        </div>

        <div class="ts-table-scroll">
          <table v-if="activeReportTab === 'accounts'" class="ts-data-table">
            <thead>
              <tr><th>Account</th><th>Total Loaded</th><th>Online</th><th>Moving</th><th>Static / Idling</th><th>Offline</th><th>Action</th></tr>
            </thead>
            <tbody>
              <tr v-for="r in accountSummaryReportRows" :key="r.target">
                <td><strong>{{ r.name }}</strong></td>
                <td>{{ r.total }}</td>
                <td style="color:#4bce2f;font-weight:700">{{ r.online }}</td>
                <td>{{ r.moving }}</td>
                <td>{{ r.stationary }}</td>
                <td style="color:#4a597a">{{ r.offline }}</td>
                <td><button type="button" class="ts-link-btn" @click="switchTopNav('Monitor'); selectAccount(r.target)">Open on Map</button></td>
              </tr>
            </tbody>
          </table>

          <table v-else class="ts-data-table">
            <thead>
              <tr>
                <th>No.</th>
                <th>Account</th>
                <th>Vehicle Name</th>
                <th>IMEI</th>
                <th v-if="activeReportTab === 'status'">Status</th>
                <th v-if="activeReportTab === 'status'">Speed</th>
                <th v-if="activeReportTab === 'expiration'">Model</th>
                <th v-if="activeReportTab === 'expiration'">Activated</th>
                <th v-if="activeReportTab === 'expiration'">Expiration</th>
                <th v-if="activeReportTab === 'mileage'">Accumulated Mileage</th>
                <th>Last GPS Update</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(v, idx) in activeVehicleReportRows" :key="v.key">
                <td>{{ idx + 1 }}</td>
                <td>{{ v.accountName }}</td>
                <td><strong>{{ v.name }}</strong></td>
                <td><code>{{ v.imei }}</code></td>
                <td v-if="activeReportTab === 'status'"><span class="ts-hit-badge" :class="getVehicleStateClass(v)">{{ getDrawerStateTitle(v) }}</span></td>
                <td v-if="activeReportTab === 'status'">{{ formatSpeedValue(getVehicleSpeedNum(v)) }} {{ sceneSettings.distanceUnit === 'mi' ? 'mph' : 'km/h' }}</td>
                <td v-if="activeReportTab === 'expiration'">{{ getInventoryForImei(v.imei).mcType || getVehicleRaw(v).mcType || '-' }}</td>
                <td v-if="activeReportTab === 'expiration'">{{ getInventoryForImei(v.imei).activationTime || '-' }}</td>
                <td v-if="activeReportTab === 'expiration'">{{ getInventoryForImei(v.imei).expiration || '-' }}</td>
                <td v-if="activeReportTab === 'mileage'"><strong>{{ formatMileageDisplay(getVehicleRaw(v).currentMileage) }}</strong></td>
                <td>{{ getVehicleGpsTime(v) }}</td>
                <td><button type="button" class="ts-link-btn" @click="jumpToVehicleFromAnywhere(v)">Locate</button></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- =====================================================================
         VIEW 5: FLEET OVERVIEW DASHBOARD (Top Nav === 'Fleet')
         ===================================================================== -->
    <section v-if="activeTopNav === 'Fleet'" class="ts-subpage-wrap" style="padding:0;gap:0;">
      <!-- TrackSolid Fleet Vertical Rail (ts_18_fleet_dashboard.png) -->
      <nav class="ts-left-rail">
        <button type="button" class="ts-rail-item active">
          <span class="ts-rail-icon-wrap"><i class="iconfont icon-Overview"></i></span>
          <span class="ts-rail-label">Dashboard</span>
        </button>
        <button type="button" class="ts-rail-item" @click="switchTopNav('Device')">
          <span class="ts-rail-icon-wrap"><i class="iconfont icon-driver"></i></span>
          <span class="ts-rail-label">Driver</span>
        </button>
        <button type="button" class="ts-rail-item" @click="switchTopNav('Device')">
          <span class="ts-rail-icon-wrap"><i class="iconfont icon-car"></i></span>
          <span class="ts-rail-label">Vehicle</span>
        </button>
        <button type="button" class="ts-rail-item" @click="switchTopNav('Report')">
          <span class="ts-rail-icon-wrap"><i class="iconfont icon-cheduibaobiao"></i></span>
          <span class="ts-rail-label">Fleet Rep...</span>
        </button>
      </nav>

      <!-- Account List Tree (ts_18_fleet_dashboard.png) -->
      <aside class="ts-subpage-tree" style="margin:8px;">
        <div class="ts-col-header"><span class="ts-col-title">Account List</span></div>
        <div class="ts-account-search-row">
          <div class="ts-input-wrap ts-customer-input">
            <input v-model="accountSearch" type="text" placeholder="Please enter the customer name" />
            <i class="iconfont icon-search ts-input-suffix"></i>
          </div>
          <button type="button" class="ts-export-btn" @click="exportCustomerVehiclesCsv"><i class="iconfont icon-export"></i></button>
        </div>
        <div class="ts-account-tree-scroll">
          <div class="ts-tree-row ts-tree-parent" :class="{ active: fleetAccountFilter === 'all' }" @click="fleetAccountFilter = 'all'">
            <i class="iconfont icon-account ts-acc-icon gold"></i>
            <span class="ts-tree-label">{{ getAccountDisplayName('fox.co', 'fox.co') }}({{ foxRootStatsLabel }})</span>
          </div>
          <div class="ts-tree-children">
            <div
              v-for="acc in orderedFilteredAccounts"
              :key="'fl-' + acc.target"
              class="ts-tree-row ts-tree-child"
              :class="{ active: fleetAccountFilter === acc.target }"
              @click="fleetAccountFilter = acc.target"
            >
              <i class="iconfont icon-account ts-acc-icon" :class="acc.target === 'cam.fox' ? 'gold' : 'blue'"></i>
              <span class="ts-tree-label">{{ getAccountDisplayName(acc.target, acc.name) }}({{ formatAccountCountPair(acc.target) }})</span>
            </div>
          </div>
        </div>
      </aside>

      <div class="ts-subpage-main" style="margin:8px 8px 8px 0;background:transparent;box-shadow:none;padding:4px 8px;overflow-y:auto;">
        <div style="display:flex;align-items:center;gap:14px;margin-bottom:12px;">
          <strong style="font-size:15px;color:#2f3b52;">Dashboard</strong>
          <label class="ts-layer-check" style="padding:0;">
            <input type="checkbox" :checked="fleetAccountFilter === 'all'" @change="fleetAccountFilter = $event.target.checked ? 'all' : 'HK-Bus100'" />
            <span>Include sub-account</span>
          </label>
        </div>

        <div class="ts-fleet-top-cards">
          <div class="ts-fleet-hero-card">
            <div class="ts-hero-cols">
              <div>
                <span>Online Vehicles</span>
                <strong><i class="iconfont icon-user"></i> {{ fleetKpis.online }}</strong>
              </div>
              <div>
                <span>Total Vehicles</span>
                <strong><i class="iconfont icon-car"></i> {{ fleetScopedVehicles.length }}</strong>
              </div>
            </div>
            <div class="ts-hero-date">Updated to {{ new Date().toISOString().slice(0, 10) }}</div>
          </div>

          <div class="ts-fleet-metric-card">
            <div class="ts-metric-head"><span>Driven distance</span><i class="iconfont icon-reports" style="color:#3b7aff"></i></div>
            <strong class="ts-metric-val">{{ fleetTotalMileageDisplay }}</strong>
            <span class="ts-metric-chip">Accumulated</span>
          </div>

          <div class="ts-fleet-metric-card">
            <div class="ts-metric-head"><span>Moving now</span><i class="iconfont icon-moves" style="color:#4bce2f"></i></div>
            <strong class="ts-metric-val">{{ fleetKpis.moving }}</strong>
            <span class="ts-metric-chip">Live</span>
          </div>

          <div class="ts-fleet-metric-card">
            <div class="ts-metric-head"><span>Static / Offline</span><i class="iconfont icon-offlines" style="color:#4a597a"></i></div>
            <strong class="ts-metric-val">{{ fleetKpis.stationary }} / {{ fleetKpis.offline }}</strong>
            <span class="ts-metric-chip">Live</span>
          </div>
        </div>

        <div class="ts-fleet-panels-row" style="margin-top:12px;">
          <div class="ts-detail-card" style="flex:1">
            <h4 class="ts-card-section-title">Hardware Models Breakdown (Real Inventory)</h4>
            <div class="ts-kv-list">
              <div v-for="m in modelBreakdownList" :key="m.model" class="ts-kv-row">
                <span>{{ m.model }}</span>
                <strong>{{ m.count }} units</strong>
              </div>
            </div>
          </div>

          <div class="ts-detail-card" style="flex:1">
            <h4 class="ts-card-section-title">Configured Vehicle Icon Categories</h4>
            <div class="ts-kv-list">
              <div v-for="ic in iconBreakdownList" :key="ic.category" class="ts-kv-row">
                <span>{{ ic.category }}</span>
                <strong>{{ ic.count }} vehicles</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- =====================================================================
         VIEW 7: GLOBAL SETTINGS PAGE (ts_20_unit_preferences.png, from fox.co -> Personal Settings)
         ===================================================================== -->
    <section v-if="activeTopNav === 'GlobalSettings'" class="ts-subpage-wrap" style="padding:0;gap:0;">
      <aside class="ts-subpage-tree" style="margin:8px;width:230px;flex:0 0 230px;">
        <div class="ts-col-header"><span class="ts-col-title">Global Settings</span></div>
        <div class="ts-account-tree-scroll" style="padding:8px;">
          <div class="ts-gs-group-hdr">Settings</div>
          <div class="ts-tree-row" :class="{ active: globalSettingsTab === 'profile' }" @click="globalSettingsTab = 'profile'">My Profile</div>
          <div class="ts-tree-row" :class="{ active: globalSettingsTab === 'display' }" @click="globalSettingsTab = 'display'">Display Settings</div>
          <div class="ts-tree-row" :class="{ active: globalSettingsTab === 'messages' }" @click="globalSettingsTab = 'messages'">Messages</div>
          <div class="ts-tree-row" :class="{ active: globalSettingsTab === 'help' }" @click="globalSettingsTab = 'help'">Help</div>
        </div>
      </aside>

      <div class="ts-subpage-main" style="margin:8px 8px 8px 0;padding:20px 28px;overflow-y:auto;">
        <div v-if="globalSettingsTab === 'profile' || globalSettingsTab === 'display'">
          <h3 style="margin:0 0 18px;font-size:16px;color:#2f3b52;">{{ globalSettingsTab === 'profile' ? 'My Profile' : 'Display Settings' }}</h3>
          <div class="ts-profile-form">
            <div class="ts-pf-row">
              <label>Timezone:</label>
              <input type="text" value="GMT+02:00 (Africa/Cairo)" disabled />
            </div>
            <div class="ts-pf-row">
              <label>Country / Region:</label>
              <input type="text" value="Egypt | 20" disabled />
            </div>
            <div class="ts-pf-row">
              <label>Unit Of Distance:</label>
              <div class="ts-radio-row">
                <label><input type="radio" value="km" v-model="sceneSettings.distanceUnit" /> km, km/h</label>
                <label><input type="radio" value="mi" v-model="sceneSettings.distanceUnit" /> mi, mph</label>
              </div>
            </div>
            <div class="ts-pf-row">
              <label>Coordinates Format:</label>
              <div class="ts-radio-row">
                <label><input type="radio" :value="true" v-model="coordDmsMode" /> DMS (29°53'53"N)</label>
                <label><input type="radio" :value="false" v-model="coordDmsMode" /> Decimal (29.898064)</label>
              </div>
            </div>
            <div class="ts-pf-row">
              <label>Default Map:</label>
              <select :value="activeBaseMap" @change="setBaseMapLayer($event.target.value)">
                <option value="street">OpenStreetMap</option>
                <option value="satellite">Esri Satellite (Earth View)</option>
              </select>
            </div>
            <div class="ts-pf-row">
              <label></label>
              <div style="display:flex;gap:10px;">
                <button type="button" class="ts-btn-primary" @click="saveSceneSettings">Save</button>
                <button type="button" class="ts-btn-ghost" @click="switchTopNav('Monitor')">Back to Monitor</button>
              </div>
            </div>
          </div>
        </div>

        <div v-else-if="globalSettingsTab === 'messages'">
          <h3 style="margin:0 0 14px;font-size:16px;color:#2f3b52;">Message Center ({{ derivedAlertItems.length }} Live Exceptions)</h3>
          <div class="ts-rail-notice">Showing real live device exceptions. Cloud server inbox requires message-center API endpoints not enabled on this read-only gateway.</div>
          <div v-for="al in derivedAlertItems.slice(0, 30)" :key="'gm-' + al.id" class="ts-alert-card" @click="jumpToVehicleFromAnywhere(al.vehicle)">
            <div class="ts-alert-top"><strong>{{ al.vehicle.name }}</strong><span class="ts-hit-badge" :class="al.badgeClass">{{ al.tag }}</span></div>
            <div class="ts-alert-sub">{{ al.reason }} · {{ al.vehicle.accountName }} · {{ al.time }}</div>
          </div>
        </div>

        <div v-else>
          <h3 style="margin:0 0 14px;font-size:16px;color:#2f3b52;">System Help & API Status</h3>
          <div class="ts-detail-card">
            <p style="font-size:13px;color:#4a597a;line-height:1.7;margin:0;">
              Connected to local read-only AWA FLEET GUARDS gateway (<code>http://127.0.0.1:5024</code>) serving real-time vehicle locations, sub-accounts, device inventory, and Arabic reverse geocoding. All cloud write operations (password reset, account deletion, GPRS commands, remote sensor configuration) are disabled to protect your live accounts.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- =====================================================================
         VIEW 6: VIDEO MODULE (Top Nav === 'Video', Honest Capability Notice)
         ===================================================================== -->
    <section v-if="activeTopNav === 'Video'" class="ts-subpage-wrap">
      <div class="ts-subpage-main" style="margin-left:12px;">
        <div class="ts-rail-notice" style="margin-bottom:12px;">
          <strong>Video Streaming Not Enabled in Backend API:</strong> Live RTSP/FLV dashcam streaming endpoints (<code>jimi.device.media.*</code>) are not configured in <code>server/api/http-server.js</code>. Dashcam-capable units (e.g. <code>JC400D</code>) detected in your inventory are listed below for map tracking.
        </div>
        <div class="ts-table-scroll">
          <table class="ts-data-table">
            <thead>
              <tr><th>No.</th><th>Device Name</th><th>IMEI</th><th>Model</th><th>Account</th><th>GPS Action</th></tr>
            </thead>
            <tbody>
              <tr v-for="(cam, i) in videoCapableInventoryRows" :key="cam.imei">
                <td>{{ i + 1 }}</td>
                <td><strong>{{ savedFleetNames[cam.imei] || cam.deviceName }}</strong></td>
                <td><code>{{ cam.imei }}</code></td>
                <td>{{ cam.mcType }}</td>
                <td>{{ getAccountDisplayName(cam.account, cam.accountName) }}</td>
                <td><button type="button" class="ts-link-btn" @click="jumpToImeiOnMap(cam.imei)">Track on Map</button></td>
              </tr>
              <tr v-if="videoCapableInventoryRows.length === 0">
                <td colspan="6" class="ts-empty-state">Click "Device" or wait a moment for inventory models to load.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- =====================================================================
         MODAL 1: ACCOUNT INFORMATION & EDIT MODAL (TrackSolid Pro Style)
         ===================================================================== -->
    <div v-if="editingAccountModal" class="ts-modal-backdrop" @click.self="editingAccountModal = null">
      <div class="ts-modal-dialog">
        <div class="ts-modal-header">
          <strong>Account Details & Local Edit — {{ editingAccountModal.loginAccount }}</strong>
          <button type="button" class="ts-pop-close" @click="editingAccountModal = null">×</button>
        </div>

        <div class="ts-modal-body">
          <div class="ts-rail-notice" style="margin-bottom:12px;">
            Real account metadata loaded from AWA FLEET GUARDS. Cloud account mutations are disabled to protect your live hierarchy; editable fields save locally in this browser.
          </div>

          <div class="ts-form-grid">
            <label class="ts-mini-field">
              <span>Parent Account (Read-only)</span>
              <input type="text" :value="editingAccountModal.parentAccount" disabled />
            </label>
            <label class="ts-mini-field">
              <span>Account Login ID (Read-only)</span>
              <input type="text" :value="editingAccountModal.loginAccount" disabled />
            </label>
            <label class="ts-mini-field">
              <span>AWA FLEET GUARDS User ID (Read-only)</span>
              <input type="text" :value="editingAccountModal.userId" disabled />
            </label>
            <label class="ts-mini-field">
              <span>Account Type (Read-only)</span>
              <input type="text" :value="editingAccountModal.accountTypeLabel" disabled />
            </label>
            <label class="ts-mini-field">
              <span>Customer Display Name</span>
              <input v-model="editingAccountModal.displayName" type="text" />
            </label>
            <label class="ts-mini-field">
              <span>Company Name</span>
              <input v-model="editingAccountModal.companyName" type="text" placeholder="Company name" />
            </label>
            <label class="ts-mini-field">
              <span>Phone</span>
              <input v-model="editingAccountModal.phone" type="text" placeholder="Contact phone" />
            </label>
            <label class="ts-mini-field">
              <span>Email</span>
              <input v-model="editingAccountModal.email" type="email" placeholder="Contact email" />
            </label>
            <label class="ts-mini-field">
              <span>Preferred Language</span>
              <select v-model="editingAccountModal.language">
                <option value="ar">Arabic (عربي)</option>
                <option value="en">English</option>
              </select>
            </label>
            <label class="ts-mini-field">
              <span>Address</span>
              <input v-model="editingAccountModal.address" type="text" placeholder="Customer address" />
            </label>
          </div>
          <label class="ts-mini-field" style="margin-top:10px;">
            <span>Remark / Notes</span>
            <input v-model="editingAccountModal.remark" type="text" placeholder="Account notes..." />
          </label>
        </div>

        <div class="ts-modal-footer">
          <button type="button" class="ts-link-btn" @click="resetAccountLocalOverride(editingAccountModal.loginAccount)">Restore Original API Values</button>
          <div class="ts-dash-footer-right">
            <button type="button" class="ts-btn-ghost" @click="editingAccountModal = null">Cancel</button>
            <button type="button" class="ts-btn-primary" @click="saveAccountEditModal">Save Local Changes</button>
          </div>
        </div>
      </div>
    </div>

    <!-- =====================================================================
         MODAL 2: DEVICE DETAILS & EDIT MODAL (Basic Info + Vehicle/Driver Info)
         ===================================================================== -->
    <div v-if="editingDeviceModal" class="ts-modal-backdrop" @click.self="editingDeviceModal = null">
      <div class="ts-modal-dialog" style="max-width:720px;">
        <div class="ts-modal-header">
          <strong>Edit</strong>
          <button type="button" class="ts-pop-close" @click="editingDeviceModal = null">×</button>
        </div>

        <!-- Exact 6 TrackSolid Pro Device Edit Tabs (ts_15_device_config_sensors.png) -->
        <div class="ts-modal-tabs">
          <button type="button" :class="{ active: deviceModalTab === 'basic' }" @click="deviceModalTab = 'basic'">Basic</button>
          <button type="button" :class="{ active: deviceModalTab === 'customer' }" @click="deviceModalTab = 'customer'">Customer</button>
          <button type="button" :class="{ active: deviceModalTab === 'alerts' }" @click="deviceModalTab = 'alerts'">Alerts</button>
          <button type="button" :class="{ active: deviceModalTab === 'sensors' }" @click="deviceModalTab = 'sensors'">Sensors</button>
          <button type="button" :class="{ active: deviceModalTab === 'camera' }" @click="deviceModalTab = 'camera'">Camera</button>
          <button type="button" :class="{ active: deviceModalTab === 'associated' }" @click="deviceModalTab = 'associated'">Associated devices</button>
        </div>

        <div class="ts-modal-body">
          <div v-if="deviceModalTab === 'basic'">
            <div class="ts-form-grid">
              <label class="ts-mini-field">
                <span>IMEI</span>
                <input type="text" :value="editingDeviceModal.imei" disabled />
              </label>
              <label class="ts-mini-field">
                <span>Device Name</span>
                <input v-model="editingDeviceModal.customName" type="text" />
              </label>
              <label class="ts-mini-field">
                <span>Account</span>
                <input type="text" :value="editingDeviceModal.accountName" disabled />
              </label>
              <label class="ts-mini-field">
                <span>Device Model</span>
                <input type="text" :value="editingDeviceModal.mcType || '-'" disabled />
              </label>
              <label class="ts-mini-field">
                <span>SIM</span>
                <input type="text" :value="editingDeviceModal.sim || '-'" disabled />
              </label>
              <label class="ts-mini-field">
                <span>Group</span>
                <select v-model="editingDeviceModal.groupId">
                  <option value="default">Default group</option>
                  <option v-for="g in customGroups" :key="g.id" :value="g.id">{{ g.name }}</option>
                </select>
              </label>
              <label class="ts-mini-field">
                <span>Activated Time</span>
                <input type="text" :value="editingDeviceModal.activationTime || '-'" disabled />
              </label>
              <label class="ts-mini-field">
                <span>Expiration Date</span>
                <input type="text" :value="editingDeviceModal.expiration || '-'" disabled />
              </label>
            </div>
            <div class="ts-mini-field" style="margin-top:10px;">
              <span>Application / Vehicle Icon (Assigned in AWA FLEET GUARDS — Read-only)</span>
              <div class="ts-app-icon-picker">
                <span
                  v-for="(cls, key) in tsCategoryToIconfont"
                  :key="key"
                  class="ts-app-icon-chip"
                  :class="{ current: editingDeviceModal.iconCategory === key }"
                  :title="key"
                >
                  <i class="iconfont" :class="cls"></i>
                </span>
              </div>
            </div>
          </div>

          <div v-else-if="deviceModalTab === 'customer'" class="ts-form-grid">
            <label class="ts-mini-field">
              <span>Driver Name</span>
              <input v-model="editingDeviceModal.driverName" type="text" placeholder="Driver name" />
            </label>
            <label class="ts-mini-field">
              <span>Driver Phone</span>
              <input v-model="editingDeviceModal.driverPhone" type="text" placeholder="Driver phone" />
            </label>
            <label class="ts-mini-field">
              <span>License Plate</span>
              <input v-model="editingDeviceModal.plateNumber" type="text" placeholder="Plate number" />
            </label>
            <label class="ts-mini-field">
              <span>VIN / Chassis</span>
              <input v-model="editingDeviceModal.vin" type="text" placeholder="VIN" />
            </label>
            <label class="ts-mini-field" style="grid-column: 1 / -1;">
              <span>Remark</span>
              <input v-model="editingDeviceModal.remark" type="text" placeholder="Notes..." />
            </label>
          </div>

          <div v-else-if="deviceModalTab === 'sensors'">
            <div class="ts-rail-notice">Sensor hardware configuration (ADC / RS232 / RS485 / Digital IN1 / 1-Wire) is read-only on this gateway to prevent modifying live tracker parameters.</div>
            <div class="ts-form-grid">
              <label class="ts-mini-field"><span>Analog Input (ADC)</span><input type="text" value="Not exposed by read-only API" disabled /></label>
              <label class="ts-mini-field"><span>TTL/RS232</span><input type="text" value="Not exposed by read-only API" disabled /></label>
              <label class="ts-mini-field"><span>RS485</span><input type="text" value="Not exposed by read-only API" disabled /></label>
              <label class="ts-mini-field"><span>Digital Input (IN1) / 1-Wire</span><input type="text" value="Not exposed by read-only API" disabled /></label>
            </div>
          </div>

          <div v-else class="ts-rail-notice" style="margin:12px 0;">
            This AWA FLEET GUARDS tab (<strong>{{ deviceModalTab }}</strong>) requires cloud write or media/alert-rule endpoints not configured in <code>server/api/http-server.js</code>. Your live device configuration remains untouched.
          </div>
        </div>

        <div class="ts-modal-footer">
          <button type="button" class="ts-link-btn" @click="resetDeviceLocalOverrides(editingDeviceModal.imei)">Restore Original Name</button>
          <div class="ts-dash-footer-right">
            <button type="button" class="ts-btn-ghost" @click="editingDeviceModal = null">Cancel</button>
            <button type="button" class="ts-btn-primary" @click="saveDeviceEditModal">Save</button>
          </div>
        </div>
      </div>
    </div>

    <!-- =====================================================================
         MODAL 3: ADD GROUP / MOVE TO GROUP MODAL
         ===================================================================== -->
    <div v-if="groupModalMode" class="ts-modal-backdrop" @click.self="groupModalMode = null">
      <div class="ts-modal-dialog" style="max-width:400px;">
        <div class="ts-modal-header">
          <strong>{{ groupModalMode === 'add' ? 'Add Device Group' : (groupModalMode === 'batch-move' ? `Set Group for ${selectedDeviceImeis.length} Devices` : 'Move Device to Group') }}</strong>
          <button type="button" class="ts-pop-close" @click="groupModalMode = null">×</button>
        </div>
        <div class="ts-modal-body">
          <label v-if="groupModalMode === 'add'" class="ts-mini-field">
            <span>Group Name</span>
            <input v-model="newGroupNameInput" type="text" placeholder="Enter group name..." @keyup.enter="confirmGroupModal" />
          </label>
          <label v-else class="ts-mini-field">
            <span>{{ groupModalMode === 'batch-move' ? `Target Group for ${selectedDeviceImeis.length} selected device(s)` : `Target Group for ${moveGroupVehicle?.name}` }}</span>
            <select v-model="moveTargetGroupId">
              <option value="default">Default group</option>
              <option v-for="g in customGroups" :key="g.id" :value="g.id">{{ g.name }}</option>
            </select>
          </label>
        </div>
        <div class="ts-modal-footer">
          <span></span>
          <div class="ts-dash-footer-right">
            <button type="button" class="ts-btn-ghost" @click="groupModalMode = null">Cancel</button>
            <button type="button" class="ts-btn-primary" @click="confirmGroupModal">Confirm</button>
          </div>
        </div>
      </div>
    </div>

    <!-- =====================================================================
         MODAL 4: SHARE VEHICLE LOCATION MODAL
         ===================================================================== -->
    <div v-if="sharingVehicle" class="ts-modal-backdrop" @click.self="sharingVehicle = null">
      <div class="ts-modal-dialog" style="max-width:440px;">
        <div class="ts-modal-header">
          <strong>Share Location — {{ sharingVehicle.name }}</strong>
          <button type="button" class="ts-pop-close" @click="sharingVehicle = null">×</button>
        </div>
        <div class="ts-modal-body">
          <label class="ts-mini-field">
            <span>Google Maps Link</span>
            <div style="display:flex;gap:6px;">
              <input type="text" :value="shareGoogleMapsUrl" readonly />
              <button type="button" class="ts-btn-primary" @click="copyText(shareGoogleMapsUrl)">Copy</button>
            </div>
          </label>
          <label class="ts-mini-field" style="margin-top:10px;">
            <span>Coordinates & Status Summary</span>
            <div style="display:flex;gap:6px;">
              <input type="text" :value="shareSummaryText" readonly />
              <button type="button" class="ts-btn-ghost" @click="copyText(shareSummaryText)">Copy</button>
            </div>
          </label>
        </div>
      </div>
    </div>

    <!-- =====================================================================
         MODAL 5: DISPLAY & UNIT PREFERENCES (ts_20_unit_preferences.png)
         ===================================================================== -->
    <div v-if="showProfilePrefsModal" class="ts-modal-backdrop" @click.self="showProfilePrefsModal = false">
      <div class="ts-modal-dialog" style="max-width:480px;">
        <div class="ts-modal-header">
          <strong>My Profile & Display Preferences</strong>
          <button type="button" class="ts-pop-close" @click="showProfilePrefsModal = false">×</button>
        </div>
        <div class="ts-modal-body">
          <div class="ts-form-grid">
            <label class="ts-mini-field">
              <span>Distance & Speed Unit</span>
              <select v-model="sceneSettings.distanceUnit">
                <option value="km">km, km/h (Metric)</option>
                <option value="mi">mi, mph (Imperial)</option>
              </select>
            </label>
            <label class="ts-mini-field">
              <span>Default Map</span>
              <select :value="activeBaseMap" @change="setBaseMapLayer($event.target.value)">
                <option value="street">OpenStreetMap</option>
                <option value="satellite">Esri Satellite (Earth View)</option>
              </select>
            </label>
            <label class="ts-mini-field">
              <span>Coordinate Display</span>
              <select :value="coordDmsMode ? 'dms' : 'dec'" @change="coordDmsMode = $event.target.value === 'dms'">
                <option value="dms">DMS (29°53'53"N)</option>
                <option value="dec">Decimal (29.898064)</option>
              </select>
            </label>
            <label class="ts-mini-field">
              <span>Vehicle Labels on Map</span>
              <select :value="sceneSettings.showMapDeviceLabels ? '1' : '0'" @change="sceneSettings.showMapDeviceLabels = $event.target.value === '1'">
                <option value="0">Hidden</option>
                <option value="1">Visible</option>
              </select>
            </label>
          </div>
        </div>
        <div class="ts-modal-footer">
          <span></span>
          <div class="ts-dash-footer-right">
            <button type="button" class="ts-btn-primary" @click="saveSceneSettings(); showProfilePrefsModal = false">Save Preferences</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Subtle Copy / Save Toast Notification -->
    <div v-if="toastMessage" class="ts-toast">{{ toastMessage }}</div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue';
import Chart from 'chart.js/auto';
import L from 'leaflet';
import { MarkerClusterGroup } from 'leaflet.markercluster';
import 'leaflet.markercluster/dist/MarkerCluster.Default.css';
import { PMTiles, leafletRasterLayer } from 'pmtiles';
import tracksolidDeviceIcons from '../assets/tracksolid-device-icons.json';
import 'leaflet/dist/leaflet.css';

const assetUrl = (relativePath) => `${import.meta.env.BASE_URL}${relativePath}`;

function exitToHostPortal() {
  if (window.parent && window.parent !== window) {
    window.parent.postMessage({ type: 'awa-gps-exit' }, window.location.origin);
    return;
  }
  showToast('Session managed by host application');
}

const billTabs = ['New card', 'New card to lifelong', 'Annual card', 'Lifelong card'];
const activeBillTab = ref('Annual card');

const billChartCanvas = ref(null);
const deviceQtyChartCanvas = ref(null);
const deviceAnalysisCanvas = ref(null);
const modelPieCanvas = ref(null);
const devicesMapRef = ref(null);
const accountSearch = ref('');
const vehicleSearch = ref('');
const selectedFleetVehicle = ref(null);
const vehicleListVersion = ref(0);
const fleetFavorites = ref([]);
const fleetHiddenVehicles = ref([]);
try {
  fleetFavorites.value = JSON.parse(localStorage.getItem('gps-fleet-favorites') || '[]');
  fleetHiddenVehicles.value = JSON.parse(localStorage.getItem('gps-fleet-hidden') || '[]');
} catch {
  fleetFavorites.value = [];
  fleetHiddenVehicles.value = [];
}

function fleetVehicleId(vehicle) {
  const marker = vehicle.marker;
  const account = marker?.options?.vehicleAccount || 'HK-Bus100';
  const id = vehicle.imei || marker?.options?.vehicleImei || marker?.options?.vehicleKey || '';
  return `${account}:${id}`;
}
function isFleetFavorite(vehicle) {
  return fleetFavorites.value.includes(fleetVehicleId(vehicle));
}
function toggleFleetFavorite(vehicle) {
  const id = fleetVehicleId(vehicle);
  fleetFavorites.value = isFleetFavorite(vehicle)
    ? fleetFavorites.value.filter(item => item !== id)
    : [...fleetFavorites.value, id];
  localStorage.setItem('gps-fleet-favorites', JSON.stringify(fleetFavorites.value));
}
function isFleetVehicleHidden(vehicle) {
  return fleetHiddenVehicles.value.includes(fleetVehicleId(vehicle));
}
function toggleFleetVehicleVisibility(vehicle) {
  const id = fleetVehicleId(vehicle);
  fleetHiddenVehicles.value = isFleetVehicleHidden(vehicle)
    ? fleetHiddenVehicles.value.filter(item => item !== id)
    : [...fleetHiddenVehicles.value, id];
  localStorage.setItem('gps-fleet-hidden', JSON.stringify(fleetHiddenVehicles.value));
  applyAccountFilter();
}

let savedFleetNames = {};
try {
  savedFleetNames = JSON.parse(localStorage.getItem('gps-fleet-custom-names') || '{}');
} catch {
  savedFleetNames = {};
}

const filteredAccounts = computed(() => {
  const query = accountSearch.value.trim().toLowerCase();
  return accountOptions.filter(account =>
    !query || account.name.toLowerCase().includes(query) ||
    account.target.toLowerCase().includes(query)
  );
});

const sidebarVehicles = computed(() => {
  vehicleListVersion.value;
  const markers = [...realVehicleMarkers, ...otherAccountMarkers];

  return markers
    .filter(marker => {
      if (selectedAccount.value === 'all') return true;
      if (marker.options.vehicleAccount) {
        return marker.options.vehicleAccount === selectedAccount.value;
      }
      return selectedAccount.value === 'HK-Bus100';
    })
    .map(marker => {
      const data = marker.options.vehicleData || {};
      const imei = String(marker.options.vehicleImei || '');
      const account = marker.options.vehicleAccount || 'HK-Bus100';
      const accountInfo = accountOptions.find(item => item.target === account);
      const originalName = data.deviceName || data.driverName || imei || 'Vehicle';
      return {
        key: marker.options.vehicleKey || imei,
        imei,
        marker,
        name: savedFleetNames[imei] || originalName,
        originalName,
        accountName: accountInfo ? accountInfo.name : 'Bus100'
      };
    });
});

const filteredVehicles = computed(() => {
  const query = vehicleSearch.value.trim().toLowerCase();
  return sidebarVehicles.value.filter(vehicle =>
    !query ||
    vehicle.name.toLowerCase().includes(query) ||
    vehicle.imei.toLowerCase().includes(query) ||
    vehicle.originalName.toLowerCase().includes(query)
  );
});

let previousSelectedMarker = null;

function isZeroCoords(lat, lng) {
  return Number(lat) === 0 && Number(lng) === 0;
}

function hasValidGpsFix(marker) {
  if (!marker) return false;
  const ll = marker.getLatLng();
  return !isZeroCoords(ll.lat, ll.lng);
}

function clearSelectedVehicleHighlight() {
  if (previousSelectedMarker) {
    try { previousSelectedMarker.setZIndexOffset(0); } catch {}
    previousSelectedMarker = null;
  }
}

function elevateSelectedVehicleMarker(marker) {
  clearSelectedVehicleHighlight();
  if (!marker || !mapInstance) return;
  try { marker.setZIndexOffset(1000); } catch {}
  previousSelectedMarker = marker;
}

function buildVehicleObjFromMarker(marker) {
  if (!marker) return null;
  const existing = allLoadedVehiclesList.value.find(v => v.marker === marker);
  if (existing) return existing;
  const data = marker.options.vehicleData || {};
  const imei = String(marker.options.vehicleImei || '');
  const account = marker.options.vehicleAccount || 'HK-Bus100';
  const accountInfo = accountOptions.find(item => item.target === account);
  const originalName = data.deviceName || data.driverName || imei || 'Vehicle';
  return {
    key: marker.options.vehicleKey || imei,
    imei,
    marker,
    name: savedFleetNames[imei] || originalName,
    originalName,
    accountTarget: account,
    accountName: accountInfo ? accountInfo.name : 'Bus100',
  };
}

function focusVehicleByMarker(marker) {
  if (!marker || !mapInstance) return;
  const vehicle = buildVehicleObjFromMarker(marker);
  if (!vehicle) return;
  if (selectedFleetVehicle.value?.marker && selectedFleetVehicle.value.marker !== marker) {
    try {
      if (selectedFleetVehicle.value.marker.isPopupOpen()) {
        selectedFleetVehicle.value.marker.closePopup();
      }
    } catch {}
  }
  showDashboardSettings.value = false;
  selectedFleetVehicle.value = vehicle;
  loadAccountPreferences(vehicle.accountTarget || 'fox.co');
  ensureInventoryLoaded();
  if (!hasValidGpsFix(marker)) {
    clearSelectedVehicleHighlight();
    showToast('No valid GPS fix for this inactive device');
    return;
  }
  if (vehicle.accountTarget === 'HK-Bus100') {
    loadVehicleAddress(marker);
  } else {
    loadOtherAccountVehicleAddress(marker);
  }
  const position = marker.getLatLng();
  const targetZoom = Math.max(mapInstance.getZoom(), 16);
  if (!mapInstance.hasLayer(marker)) marker.addTo(mapInstance);
  mapInstance.setView(position, targetZoom, { animate: true });
  elevateSelectedVehicleMarker(marker);
  applyAccountFilter();
  marker.openPopup();
}

function selectFleetVehicle(vehicle) {
  if (!vehicle || !vehicle.marker) return;
  focusVehicleByMarker(vehicle.marker);
}

function closeFleetVehicleDetails() {
  if (selectedFleetVehicle.value?.marker?.isPopupOpen?.()) {
    selectedFleetVehicle.value.marker.closePopup();
  }
  selectedFleetVehicle.value = null;
  clearSelectedVehicleHighlight();
  applyAccountFilter();
}

function locateFleetVehicle(vehicle) {
  const marker = vehicle && vehicle.marker;
  if (!marker || !mapInstance) return;
  if (!hasValidGpsFix(marker)) {
    showToast('No valid GPS fix for this inactive device');
    return;
  }
  const position = marker.getLatLng();
  if (!mapInstance.hasLayer(marker)) marker.addTo(mapInstance);
  mapInstance.setView(position, Math.max(mapInstance.getZoom(), 16), { animate: true });
  elevateSelectedVehicleMarker(marker);
  marker.openPopup();
}

function editFleetVehicleName(vehicle) {
  if (!vehicle || !vehicle.imei) return;
  const nextName = window.prompt('Enter a custom vehicle name:', vehicle.name);
  if (nextName === null || !nextName.trim()) return;
  savedFleetNames[vehicle.imei] = nextName.trim();
  localStorage.setItem('gps-fleet-custom-names', JSON.stringify(savedFleetNames));
  vehicleListVersion.value++;
}
const isMapExpanded = ref(false);

let billChartInstance = null;
let deviceQtyChartInstance = null;
let deviceAnalysisInstance = null;
let modelPieInstance = null;
let mapInstance = null;
const showRealVehicles = ref(false);
let realVehicleMarkers = [];
let vehicleRefreshTimer = null;
let vehicleRefreshInProgress = false;
let selectedVehicleRefreshTimer = null;
let selectedVehicleMarker = null;

const showOtherAccountVehicles = ref(false);

const selectedAccount = ref('all');
const selectedAccountName = ref('كل الحسابات');
const accountTreeExpanded = ref(false);
const accountParentExpanded = ref(true);

const accountOptions = [
  { target: 'HK-Bus100', name: 'Bus100' },
  { target: 'private200', name: 'خوارج' },
  { target: 'M3000', name: 'البطاطس' },
  { target: 'Egy200', name: 'ايجيبت تريد' },
  { target: 'Captainx', name: 'Captainx' },
  { target: 'Fox40', name: 'Fox40' },
  { target: 'cam.fox', name: 'تسويق' },
  { target: 'Sales.egy', name: 'Sales.egy' },
  { target: 'egypt2026', name: 'المصرين' },
  { target: 'softwfox', name: 'softwfox' },
];

function getAccountVehicleCount(target) {
  vehicleListVersion.value;

  if (target === 'HK-Bus100') {
    return realVehicleMarkers.length;
  }

  return otherAccountMarkers.filter(
    marker => marker.options.vehicleAccount === target
  ).length;
}
function toggleFoxAccount() {
  accountParentExpanded.value = !accountParentExpanded.value;
  selectAccount('all');
}

// Original TrackSolid Pro marker image, matched strictly by IMEI (vehicles not in the
// mapping keep the existing marker below). Heading index 1..8 follows the platform:
// 1=N(338-22) 2=NE 3=E 4=SE 5=S 6=SW(default) 7=W 8=NW.
function getTracksolidMarkerIcon(vehicle = {}) {
  const imei = String(vehicle.imei || '');
  const category = Object.prototype.hasOwnProperty.call(tracksolidDeviceIcons, imei)
    ? tracksolidDeviceIcons[imei]
    : null;
  if (!category) return null;

  const rawDir = vehicle.heading ?? vehicle.course ?? vehicle.bearing ?? vehicle.direction;
  const deg = Number(rawDir);
  let index = 6;
  if (rawDir !== undefined && rawDir !== null && rawDir !== '' && Number.isFinite(deg)) {
    const d = ((deg % 360) + 360) % 360;
    if (d >= 338 || d <= 22) index = 1;
    else if (d <= 67) index = 2;
    else if (d <= 112) index = 3;
    else if (d <= 157) index = 4;
    else if (d <= 202) index = 5;
    else if (d <= 247) index = 6;
    else if (d <= 292) index = 7;
    else index = 8;
  }

  const size = 48;
  const url = `${import.meta.env.BASE_URL}tracksolid-icons/${category}${index}.png`;
  const rawLabel = String(vehicle.name || vehicle.deviceName || imei || '');
  const safeLabel = rawLabel
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
  return L.divIcon({
    className: 'fleet-truck-marker',
    html: `<img src="${url}" width="${size}" height="${size}" alt="" style="display:block;" /><span class="ts-marker-label">${safeLabel}</span>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2]
  });
}

function createTruckIcon(vehicle = {}) {
  const tracksolidIcon = getTracksolidMarkerIcon(vehicle);
  if (tracksolidIcon) return tracksolidIcon;

  const rawStatus = String(
    vehicle.status ??
    vehicle.state ??
    vehicle.movementStatus ??
    (vehicle.isMoving === true ? 'moving' : vehicle.isMoving === false ? 'stopped' : 'offline')
  ).toLowerCase().trim();

  const isMoving = rawStatus.includes('mov') || rawStatus.includes('drive') || rawStatus.includes('run') || rawStatus.includes('active');
  const isIdle = rawStatus.includes('idle') || rawStatus.includes('stop') || rawStatus.includes('park') || rawStatus.includes('wait');

  const accentColor = isMoving
    ? '#10b981'
    : isIdle
      ? '#f59e0b'
      : '#64748b';

  const bodyFill = '#f8fafc';
  const bodyStroke = '#0f172a';
  const cabFill = '#1e293b';
  const glassFill = '#38bdf8';

  const rawHeading = Number(
    vehicle.heading ??
    vehicle.course ??
    vehicle.bearing ??
    vehicle.direction ??
    0
  );
  const heading = Number.isFinite(rawHeading) ? rawHeading : 0;

  const iconWidth = 24;
  const iconHeight = 36;

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${iconWidth}" height="${iconHeight}" viewBox="0 0 24 36" aria-hidden="true" style="display:block;overflow:visible;">
      <defs>
        <filter id="truckShadow" x="-30%" y="-25%" width="160%" height="160%">
          <feDropShadow dx="0" dy="1.5" stdDeviation="1.2" flood-color="#0f172a" flood-opacity="0.28" />
        </filter>
      </defs>
      <g transform="rotate(${heading} 12 18)" filter="url(#truckShadow)">
        <rect x="6.5" y="27.5" width="11" height="2" rx="1" fill="${accentColor}" />
        <rect x="4.5" y="10.5" width="15" height="17.5" rx="2.5" fill="${bodyFill}" stroke="${bodyStroke}" stroke-width="1.4" />
        <line x1="12" y1="12.5" x2="12" y2="26" stroke="#cbd5e1" stroke-width="1" stroke-dasharray="2 2" />
        <rect x="5" y="3" width="14" height="8.5" rx="2.8" fill="${cabFill}" stroke="${bodyStroke}" stroke-width="1.4" />
        <rect x="6.6" y="4.5" width="10.8" height="2.6" rx="1.1" fill="${glassFill}" opacity="0.88" />
        <line x1="3.2" y1="7.2" x2="5" y2="7.2" stroke="${bodyStroke}" stroke-width="1.5" stroke-linecap="round" />
        <line x1="19" y1="7.2" x2="20.8" y2="7.2" stroke="${bodyStroke}" stroke-width="1.5" stroke-linecap="round" />
        <rect x="7" y="2.2" width="10" height="1.5" rx="0.75" fill="${accentColor}" />
      </g>
    </svg>
  `.trim();

  return L.divIcon({
    className: 'fleet-truck-marker',
    html: svg,
    iconSize: [iconWidth, iconHeight],
    iconAnchor: [Math.round(iconWidth / 2), Math.round(iconHeight / 2)],
    popupAnchor: [0, -Math.round(iconHeight / 2) - 2]
  });
}
function applyAccountFilter() {
  if (!mapInstance) return;

  realVehicleMarkers.forEach(marker => {
    const accountVisible = selectedAccount.value === 'all' ||
      selectedAccount.value === 'HK-Bus100';
    const vehicleId = `${marker.options.vehicleAccount || 'HK-Bus100'}:${marker.options.vehicleImei || ''}`;
    const visible = accountVisible && !fleetHiddenVehicles.value.includes(vehicleId) && hasValidGpsFix(marker);

    if (visible && !mapInstance.hasLayer(marker)) marker.addTo(mapInstance);
    if (!visible && mapInstance.hasLayer(marker)) mapInstance.removeLayer(marker);
  });

  otherAccountMarkers.forEach(marker => {
    const accountVisible = selectedAccount.value === 'all' ||
      marker.options.vehicleAccount === selectedAccount.value;
    const vehicleId = `${marker.options.vehicleAccount || 'HK-Bus100'}:${marker.options.vehicleImei || marker.options.vehicleKey || ''}`;
    const visible = accountVisible && !fleetHiddenVehicles.value.includes(vehicleId) && hasValidGpsFix(marker);

    if (visible && !mapInstance.hasLayer(marker)) marker.addTo(mapInstance);
    if (!visible && mapInstance.hasLayer(marker)) mapInstance.removeLayer(marker);
  });
}

async function selectAccount(target) {
  const account = accountOptions.find(item => item.target === target);

  selectedAccount.value = target;
  selectedAccountName.value = target === 'all' ? 'كل الحسابات' : account.name;
  accountTreeExpanded.value = false;
  showDashboardSettings.value = false;
  if (
    selectedFleetVehicle.value &&
    target !== 'all' &&
    selectedFleetVehicle.value.accountTarget &&
    selectedFleetVehicle.value.accountTarget !== target
  ) {
    selectedFleetVehicle.value = null;
  }
  loadAccountPreferences(target === 'all' ? 'fox.co' : target);

  stopSelectedVehicleRefresh();
  stopOtherAccountVehicleRefresh();

  [...realVehicleMarkers, ...otherAccountMarkers].forEach(marker => {
    if (marker.isPopupOpen()) marker.closePopup();
  });

  showRealVehicles.value = true;
  showOtherAccountVehicles.value = true;

  await Promise.all([
    loadBus100Vehicles(),
    loadOtherAccountVehicles()
  ]);

  applyAccountFilter();
}
let otherAccountMarkers = [];
let otherAccountRefreshBusy = false;
let otherAccountSelectedVehicleTimer = null;
let otherAccountSelectedVehicleMarker = null;

function addTwoHoursToGpsTime(value) {
    if (!value) return value;
    const raw = String(value).trim();
    const normalized = raw.includes('T') ? raw : raw.replace(' ', 'T');
    const dateInput = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(normalized)
        ? normalized
        : normalized + 'Z';
    const parsed = Date.parse(dateInput);
    if (Number.isNaN(parsed)) return value;
    return new Date(parsed + 2 * 60 * 60 * 1000)
        .toISOString().replace('T', ' ').replace(/\.000Z$/, '');
}
function buildOtherAccountPopup(vehicle, addressOverride = null) {
  const account = String(vehicle.accountName || vehicle.account || '');
  const driverName = String(savedFleetNames[vehicle.imei] || vehicle.deviceName || vehicle.imei || 'غير متاحة');
  const speed = Number(vehicle.speed);
  const speedText = Number.isFinite(speed) ? `${speed} كم/س` : 'غير متاحة';
  const lat = Number(vehicle.lat);
  const lng = Number(vehicle.lng);
  const gpsTime = addTwoHoursToGpsTime(String(vehicle.gpsTime || 'غير متاحة'));
  const address = String(
    addressOverride || vehicle.locDesc || vehicle.address || 'جارٍ تحديد العنوان...'
  );

  return `
    <div class="ts-leaflet-popup" dir="rtl">
      <div class="ts-popup-head">
        <strong>${driverName}</strong>
        <span class="ts-popup-acc-tag">${account}</span>
      </div>
      <div class="ts-popup-rows">
        <div><span>الحساب:</span> <strong>${account}</strong></div>
        <div><span>السائق / المركبة:</span> <strong>${driverName}</strong></div>
        <div><span>السرعة الحالية:</span> <strong>${speedText}</strong></div>
        <div><span>العنوان:</span> <strong>${address}</strong></div>
        <div><span>الإحداثيات:</span> <strong dir="ltr">${lat.toFixed(6)}, ${lng.toFixed(6)}</strong></div>
        <div><span>آخر تحديث GPS:</span> <strong dir="ltr">${gpsTime}</strong></div>
      </div>
    </div>
  `;
}

async function loadOtherAccountVehicleAddress(marker) {
  if (
    !marker ||
    !showOtherAccountVehicles.value ||
    !mapInstance ||
    !mapInstance.hasLayer(marker)
  ) return;

  const vehicle = marker.options.vehicleData || {};
  const lat = Number(vehicle.lat);
  const lng = Number(vehicle.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

  const locationKey = `${lat.toFixed(5)},${lng.toFixed(5)}`;

  if (
    marker.options.addressKey === locationKey &&
    marker.options.vehicleAddress
  ) {
    marker.setPopupContent(
      buildOtherAccountPopup(vehicle, marker.options.vehicleAddress)
    );
    return;
  }

  const loadingText = '\u062c\u0627\u0631\u064d \u062a\u062d\u062f\u064a\u062f \u0627\u0644\u0639\u0646\u0648\u0627\u0646';
  marker.setPopupContent(buildOtherAccountPopup(vehicle, loadingText));

  try {
    const response = await fetch(
      `/api/geocode/reverse?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}`
    );

    if (!response.ok) {
      throw new Error('Reverse geocoding failed: ' + response.status);
    }

    const data = await response.json();
    const address = data?.result?.address || data?.address || data?.display_name;

    if (!address) throw new Error('Address not found');

    const currentVehicle = marker.options.vehicleData || {};
    const currentLat = Number(currentVehicle.lat);
    const currentLng = Number(currentVehicle.lng);
    const currentKey = Number.isFinite(currentLat) && Number.isFinite(currentLng)
      ? `${currentLat.toFixed(5)},${currentLng.toFixed(5)}`
      : '';

    if (
      !showOtherAccountVehicles.value ||
      !mapInstance ||
      !mapInstance.hasLayer(marker) ||
      !marker.isPopupOpen() ||
      currentKey !== locationKey
    ) return;

    marker.options.addressKey = locationKey;
    marker.options.vehicleAddress = String(address);
    vehicleListVersion.value++;
    marker.setPopupContent(
      buildOtherAccountPopup(currentVehicle, marker.options.vehicleAddress)
    );
  } catch (error) {
    console.error('Other account vehicle address error:', error.message);

    const currentVehicle = marker.options.vehicleData || {};
    const currentLat = Number(currentVehicle.lat);
    const currentLng = Number(currentVehicle.lng);
    const currentKey = Number.isFinite(currentLat) && Number.isFinite(currentLng)
      ? `${currentLat.toFixed(5)},${currentLng.toFixed(5)}`
      : '';

    if (
      showOtherAccountVehicles.value &&
      mapInstance &&
      mapInstance.hasLayer(marker) &&
      marker.isPopupOpen() &&
      currentKey === locationKey
    ) {
      marker.setPopupContent(
        buildOtherAccountPopup(
          currentVehicle,
          '\u062a\u0639\u0630\u0631 \u062a\u062d\u062f\u064a\u062f \u0627\u0644\u0639\u0646\u0648\u0627\u0646'
        )
      );
    }
  }
}

function stopOtherAccountVehicleRefresh(marker = null) {
  if (marker && otherAccountSelectedVehicleMarker !== marker) return;

  if (otherAccountSelectedVehicleTimer) {
    clearInterval(otherAccountSelectedVehicleTimer);
    otherAccountSelectedVehicleTimer = null;
  }

  otherAccountSelectedVehicleMarker = null;
}

async function refreshOtherAccountVehicle(marker) {
  if (
    !marker ||
    otherAccountSelectedVehicleMarker !== marker ||
    !showOtherAccountVehicles.value
  ) {
    return;
  }

  if (marker.options.locationRefreshBusy) return;

  marker.options.locationRefreshBusy = true;

  try {
    const account = marker.options.vehicleAccount;
    const imei = marker.options.vehicleImei;

    const response = await fetch(
      '/api/tracksolid/other-account-device-location?account=' +
      encodeURIComponent(account) +
      '&imei=' + encodeURIComponent(imei)
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || ('Request failed: ' + response.status));
    }

    const result = await response.json();
    const locations = Array.isArray(result.result) ? result.result : [];

    const vehicle = locations.find(
      item => String(item.imei) === String(imei)
    ) || locations[0];

    if (!vehicle) return;

    const lat = Number(vehicle.lat);
    const lng = Number(vehicle.lng);

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

    if (
      otherAccountSelectedVehicleMarker !== marker ||
      !showOtherAccountVehicles.value ||
      !mapInstance ||
      !mapInstance.hasLayer(marker)
    ) {
      return;
    }

    const previousPosition = marker.getLatLng();
    const positionChanged =
      previousPosition.lat.toFixed(5) !== lat.toFixed(5) ||
      previousPosition.lng.toFixed(5) !== lng.toFixed(5);

    marker.options.vehicleData = {
      ...(marker.options.vehicleData || {}),
      ...vehicle,
      lat,
      lng,
    };

    marker.setLatLng([lat, lng]);
    marker.setIcon(createTruckIcon(marker.options.vehicleData));

    if (positionChanged) {
      delete marker.options.vehicleAddress;
      delete marker.options.addressKey;
    }

    marker.setPopupContent(
      buildOtherAccountPopup(
        marker.options.vehicleData,
        marker.options.vehicleAddress ||
          marker.options.vehicleData.locDesc ||
          marker.options.vehicleData.address ||
          'جارٍ تحديد العنوان...'
      )
    );

    if (positionChanged) {
      loadOtherAccountVehicleAddress(marker);
    }
  } catch (error) {
    console.error('Other account selected vehicle refresh error:', error.message);
  } finally {
    marker.options.locationRefreshBusy = false;
  }
}

function startOtherAccountVehicleRefresh(marker) {
  stopOtherAccountVehicleRefresh();

  otherAccountSelectedVehicleMarker = marker;

  // Refresh immediately, then only while this vehicle popup remains open.
  refreshOtherAccountVehicle(marker);

  otherAccountSelectedVehicleTimer = setInterval(() => {
    refreshOtherAccountVehicle(marker);
  }, 30 * 1000);
}

function clearOtherAccountMarkers() {
  stopOtherAccountVehicleRefresh();

  otherAccountMarkers.forEach(marker => {
    if (mapInstance && mapInstance.hasLayer(marker)) {
      mapInstance.removeLayer(marker);
    }
  });

  otherAccountMarkers = [];
}

async function loadOtherAccountVehicles() {
  if (otherAccountRefreshBusy || !mapInstance || !showOtherAccountVehicles.value) return;

  otherAccountRefreshBusy = true;

  try {
    const response = await fetch('/api/tracksolid/other-account-locations');

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || ('Request failed: ' + response.status));
    }

    const data = await response.json();
    const vehicles = Array.isArray(data.result) ? data.result : [];
    const currentKeys = new Set();

    vehicles.forEach(vehicle => {
      const lat = Number(vehicle.lat);
      const lng = Number(vehicle.lng);
      const imei = String(vehicle.imei || '');

      if (!/^\d{10,20}$/.test(imei) || !Number.isFinite(lat) || !Number.isFinite(lng)) return;

      const account = String(vehicle.account || '');
      const key = account + ':' + imei;
      currentKeys.add(key);
      recordSessionTrackPoint(key, lat, lng, vehicle.gpsTime);

      let marker = otherAccountMarkers.find(item => item.options.vehicleKey === key);

      if (marker) {
        marker.setLatLng([lat, lng]);
        marker.options.vehicleData = vehicle;
        marker.setIcon(createTruckIcon(vehicle));
      } else {
        marker = L.marker([lat, lng], {
          icon: createTruckIcon(vehicle),
          vehicleKey: key,
          vehicleImei: imei,
          vehicleAccount: account,
          vehicleData: vehicle,
        }).bindPopup(buildOtherAccountPopup(vehicle));
        if (!isZeroCoords(lat, lng)) {
          marker.addTo(mapInstance);
        }

        marker.on('click', () => {
          focusVehicleByMarker(marker);
        });

        marker.on('mouseover', () => {
          startOtherAccountVehicleRefresh(marker);
        });

        marker.on('mouseout', () => {
          stopOtherAccountVehicleRefresh(marker);
        });

        marker.on('popupopen', () => {
          loadOtherAccountVehicleAddress(marker);
        });

        otherAccountMarkers.push(marker);
      }
    });

    otherAccountMarkers = otherAccountMarkers.filter(marker => {
      if (!currentKeys.has(marker.options.vehicleKey)) {
        if (otherAccountSelectedVehicleMarker === marker) {
          stopOtherAccountVehicleRefresh(marker);
        }
        if (mapInstance && mapInstance.hasLayer(marker)) {
          mapInstance.removeLayer(marker);
        }
        return false;
      }
      return true;
    });

    applyAccountFilter();

    console.log('Other TrackSolid accounts updated:', vehicles.length, 'Markers:', otherAccountMarkers.length, 'Visible:', otherAccountMarkers.filter(marker => mapInstance.hasLayer(marker)).length,
      'Failed accounts:', (data.failedAccounts || []).length);
  } catch (error) {
    console.error('Other TrackSolid accounts error:', error.message);
  } finally {
    vehicleListVersion.value++;
    otherAccountRefreshBusy = false;
  }
}

async function toggleOtherAccountVehicles() {
  showOtherAccountVehicles.value = !showOtherAccountVehicles.value;

  if (showOtherAccountVehicles.value) {
    await loadOtherAccountVehicles();
  } else {
    clearOtherAccountMarkers();
  }
}

onUnmounted(() => {
  if (refreshCountdownTimer) {
    clearInterval(refreshCountdownTimer);
    refreshCountdownTimer = null;
  }
  clearOtherAccountMarkers();
});
function buildVehiclePopup(data, address) {
  const imei = String(data.imei || '');
  const title = String((imei && savedFleetNames[imei]) || data.driverName || 'غير معروف');
  const latNum = Number(data.lat);
  const lngNum = Number(data.lng);
  const coords = Number.isFinite(latNum) && Number.isFinite(lngNum)
    ? `${latNum.toFixed(6)}, ${lngNum.toFixed(6)}`
    : `${data.lat}, ${data.lng}`;
  return `
    <div class="ts-leaflet-popup" dir="rtl">
      <div class="ts-popup-head">
        <strong>${title}</strong>
        <span class="ts-popup-acc-tag">Bus100</span>
      </div>
      <div class="ts-popup-rows">
        <div><span>السائق / المركبة:</span> <strong>${title}</strong></div>
        <div><span>السرعة الحالية:</span> <strong>${data.speedText}</strong></div>
        <div><span>العنوان:</span> <strong>${address}</strong></div>
        <div><span>الإحداثيات:</span> <strong dir="ltr">${coords}</strong></div>
        <div><span>آخر تحديث GPS:</span> <strong dir="ltr">${data.gpsTime}</strong></div>
      </div>
    </div>
  `;
}
async function loadVehicleAddress(marker) {
  const vehicle = marker.options.vehicleData;
  if (!vehicle) return;

  const lat = vehicle.lat;
  const lng = vehicle.lng;
  const locationKey = `${lat.toFixed(5)},${lng.toFixed(5)}`;

  if (
    marker.options.addressKey === locationKey &&
    marker.options.vehicleAddress
  ) {
    marker.setPopupContent(
      buildVehiclePopup(vehicle, marker.options.vehicleAddress)
    );
    return;
  }

  marker.setPopupContent(
    buildVehiclePopup(vehicle, 'جارٍ تحديد العنوان...')
  );

  try {
    const params = new URLSearchParams({
      lat: String(lat),
      lon: String(lng),
    });

    const response = await fetch(
      `/api/geocode/reverse?${params.toString()}`
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Address lookup failed');
    }

    const address = result.address || 'العنوان غير متاح';

    const currentKey =
      `${marker.getLatLng().lat.toFixed(5)},${marker.getLatLng().lng.toFixed(5)}`;

    if (currentKey !== locationKey) return;

    marker.options.addressKey = locationKey;
    marker.options.vehicleAddress = address;
    vehicleListVersion.value++;

    marker.setPopupContent(buildVehiclePopup(
      marker.options.vehicleData,
      address
    ));
  } catch (error) {
    console.error('Vehicle address error:', error.message);

    marker.setPopupContent(
      buildVehiclePopup(vehicle, 'تعذر تحديد العنوان، حاول مرة أخرى')
    );
  }
}
async function refreshSelectedVehicle(marker) {
  if (
    !marker ||
    selectedVehicleMarker !== marker
  ) {
    return;
  }

  if (marker.options.locationRefreshBusy) return;

  marker.options.locationRefreshBusy = true;

  try {
    const imei = marker.options.vehicleImei;

    const response = await fetch(
      `/api/tracksolid/device-location?imei=${encodeURIComponent(imei)}`
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `Request failed: ${response.status}`);
    }

    const result = await response.json();
    const locations = Array.isArray(result.result) ? result.result : [];

    const vehicle = locations.find(
      item => String(item.imei) === String(imei)
    ) || locations[0];

    if (!vehicle) return;

    const lat = Number(vehicle.lat);
    const lng = Number(vehicle.lng);

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

    if (
      selectedVehicleMarker !== marker ||
      !mapInstance ||
      !mapInstance.hasLayer(marker)
    ) {
      return;
    }

    const oldPosition = marker.getLatLng();
    const positionChanged =
      oldPosition.lat.toFixed(5) !== lat.toFixed(5) ||
      oldPosition.lng.toFixed(5) !== lng.toFixed(5);

    const previousData = marker.options.vehicleData || {};

    const speed = Number(vehicle.speed);

    const vehicleData = {
      ...previousData,
      ...vehicle,
      driverName: vehicle.deviceName || previousData.driverName || 'غير معروف',
      speedText: Number.isFinite(speed) ? `${speed} كم/س` : 'غير متاحة',
      lat,
      lng,
      gpsTime: vehicle.gpsTime || previousData.gpsTime || 'غير متاح',
    };

    marker.options.vehicleData = vehicleData;
  marker.setIcon(createTruckIcon({ ...vehicleData, imei, direction: vehicle.direction }));
    marker.setLatLng([lat, lng]);

    if (positionChanged) {
      delete marker.options.vehicleAddress;
      delete marker.options.addressKey;
    }

    const address = marker.options.vehicleAddress || 'اضغط لعرض العنوان';

    marker.setPopupContent(buildVehiclePopup(vehicleData, address));

    if (positionChanged && marker.isPopupOpen()) {
      loadVehicleAddress(marker);
    }

  } catch (error) {
    console.error('Selected vehicle refresh error:', error.message);
  } finally {
    marker.options.locationRefreshBusy = false;
  }
}

function startSelectedVehicleRefresh(marker) {
  stopSelectedVehicleRefresh();

  selectedVehicleMarker = marker;

  // Refresh immediately, then every 30 seconds
  refreshSelectedVehicle(marker);

  selectedVehicleRefreshTimer = setInterval(() => {
    refreshSelectedVehicle(marker);
  }, 30 * 1000);
}

function stopSelectedVehicleRefresh(marker = null) {
  if (marker && selectedVehicleMarker !== marker) return;

  if (selectedVehicleRefreshTimer) {
    clearInterval(selectedVehicleRefreshTimer);
    selectedVehicleRefreshTimer = null;
  }

  selectedVehicleMarker = null;
}
async function loadBus100Vehicles() {
  if (vehicleRefreshInProgress || !mapInstance) return;

  vehicleRefreshInProgress = true;

  try {
    const response = await fetch('/api/tracksolid/bus100-locations');

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.error || `Request failed: ${response.status}`
      );
    }

    const data = await response.json();
    const vehicles = Array.isArray(data.result) ? data.result : [];

    const currentVehicles = new Set();

    vehicles.forEach((vehicle) => {
      const lat = Number(vehicle.lat);
      const lng = Number(vehicle.lng);
      const imei = String(vehicle.imei || vehicle.deviceName || '');

      if (!imei || !Number.isFinite(lat) || !Number.isFinite(lng)) {
        return;
      }

      currentVehicles.add(imei);
      recordSessionTrackPoint(imei, lat, lng, vehicle.gpsTime);

      let marker = realVehicleMarkers.find(
        item => item.options.vehicleImei === imei
      );

      const driverName = vehicle.deviceName || 'غير معروف';
      const speed = Number(vehicle.speed);
      const speedText = Number.isFinite(speed) ? `${speed} كم/س` : 'غير متاحة';
   const gpsTime = addTwoHoursToGpsTime(vehicle.gpsTime || 'غير متاح');

const vehicleData = {
  ...vehicle,
  driverName,
  speedText,
  lat,
  lng,
  gpsTime,
};

const address = vehicle.locDesc || 'اضغط لعرض العنوان';

const popupContent = buildVehiclePopup(vehicleData, address);

if (marker) {
  marker.setLatLng([lat, lng]);
  marker.options.vehicleData = vehicleData;
  marker.setIcon(createTruckIcon({ ...vehicleData, imei, direction: vehicle.direction }));

  const currentKey = `${lat.toFixed(5)},${lng.toFixed(5)}`;

  if (marker.options.addressKey !== currentKey) {
    delete marker.options.vehicleAddress;
    delete marker.options.addressKey;
  }

  const currentAddress =
    marker.options.vehicleAddress || 'اضغط لعرض العنوان';

  marker.setPopupContent(
    buildVehiclePopup(vehicleData, currentAddress)
  );

} else {
  marker = L.marker([lat, lng], {
    icon: createTruckIcon({ ...vehicleData, imei, direction: vehicle.direction }),
    vehicleImei: imei,
    vehicleAccount: 'HK-Bus100',
    vehicleData,
  })
    .bindPopup(popupContent);
  if (!isZeroCoords(lat, lng)) {
    marker.addTo(mapInstance);
  }
marker.on('click', () => {
  focusVehicleByMarker(marker);
});

marker.on('mouseover', () => {
  startSelectedVehicleRefresh(marker);
});

marker.on('mouseout', () => {
  stopSelectedVehicleRefresh(marker);
});

marker.on('popupopen', () => {
  loadVehicleAddress(marker);
});
  realVehicleMarkers.push(marker);
}
    });

    realVehicleMarkers = realVehicleMarkers.filter((marker) => {
      if (!currentVehicles.has(marker.options.vehicleImei)) {
        mapInstance.removeLayer(marker);
        return false;
      }

      return true;
    });

    applyAccountFilter();
    console.log(`Bus100 vehicles updated: ${vehicles.length}`);
  } catch (error) {
    console.error('Bus100 vehicles error:', error.message);
  } finally {
    vehicleListVersion.value++;
    vehicleRefreshInProgress = false;
  }
}

async function toggleRealVehicles() {
  showRealVehicles.value = !showRealVehicles.value;

  if (showRealVehicles.value) {
    await loadBus100Vehicles();
  } else {
    stopSelectedVehicleRefresh();

    realVehicleMarkers.forEach(marker => {
      if (marker.isPopupOpen()) {
        marker.closePopup();
      }

      if (mapInstance) {
        mapInstance.removeLayer(marker);
      }
    });

    realVehicleMarkers = [];
  }
}

onUnmounted(() => {
  clearInterval(vehicleRefreshTimer);
  vehicleRefreshTimer = null;
  stopSelectedVehicleRefresh();
});

// Custom plugin to draw exact data value labels on bars matching reference screenshots
const barDataLabelsPlugin = {
  id: 'barDataLabels',
  afterDatasetsDraw(chart) {
    const { ctx } = chart;
    ctx.save();
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';

    chart.data.datasets.forEach((dataset, datasetIndex) => {
      const meta = chart.getDatasetMeta(datasetIndex);
      if (!meta.hidden) {
        meta.data.forEach((element, index) => {
          const val = dataset.data[index];
          const x = element.x;
          const y = val > 0 ? element.y - 2 : element.base - 4;
          ctx.fillStyle = dataset.backgroundColor || '#666';
          ctx.fillText(val, x, y);
        });
      }
    });
    ctx.restore();
  }
};

onMounted(() => {
  initMap();
  selectAccount('all');
  ensureInventoryLoaded();
  refreshCountdownTimer = setInterval(() => {
    refreshCountdown.value = refreshCountdown.value > 1 ? refreshCountdown.value - 1 : (refreshIntervalSec.value || 30);
  }, 1000);
});

watch(activeBillTab, () => {
  if (billChartInstance) {
    billChartInstance.update();
  }
});

async function toggleMapExpand() {
  isMapExpanded.value = !isMapExpanded.value;
  await nextTick();
  if (mapInstance) mapInstance.invalidateSize();
}

function initBillChart() {
  if (!billChartCanvas.value) return;
  const ctx = billChartCanvas.value.getContext('2d');
  billChartInstance = new Chart(ctx, {
    type: 'bar',
    plugins: [barDataLabelsPlugin],
    data: {
      labels: ['202607', '202608', '202609'],
      datasets: [
        {
          label: 'Purchase',
          data: [0, 0, 0],
          backgroundColor: '#1890ff',
          barPercentage: 0.35,
          categoryPercentage: 0.5
        },
        {
          label: 'Used',
          data: [0, 0, 0],
          backgroundColor: '#f5222d',
          barPercentage: 0.35,
          categoryPercentage: 0.5
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: { enabled: true }
      },
      scales: {
        y: {
          min: 0,
          max: 1,
          ticks: { stepSize: 0.2, color: '#909399', font: { size: 11 } },
          title: { display: true, text: 'Quantity', font: { size: 11 }, color: '#909399' },
          grid: { color: '#f5f5f5' }
        },
        x: {
          ticks: { color: '#909399', font: { size: 11 } },
          title: { display: true, text: 'Month', font: { size: 11 }, color: '#909399' },
          grid: { display: false }
        }
      }
    }
  });
}

function initDeviceQtyChart() {
  if (!deviceQtyChartCanvas.value) return;
  const ctx = deviceQtyChartCanvas.value.getContext('2d');
  deviceQtyChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: ['202607', '202608', '202609'],
      datasets: [
        {
          label: 'Total',
          data: [1, 2, 1],
          borderColor: '#1890ff',
          backgroundColor: 'transparent',
          tension: 0.45,
          pointBackgroundColor: '#ffffff',
          pointBorderColor: '#1890ff',
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6
        },
        {
          label: 'Expired',
          data: [0, 0.05, 1],
          borderColor: '#f5222d',
          backgroundColor: 'transparent',
          tension: 0.45,
          pointBackgroundColor: '#ffffff',
          pointBorderColor: '#f5222d',
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: { enabled: true }
      },
      scales: {
        y: {
          min: 0,
          max: 2,
          ticks: { stepSize: 0.5, color: '#909399', font: { size: 11 } },
          title: { display: true, text: 'Quantity', font: { size: 11 }, color: '#909399' },
          grid: { color: '#f5f5f5' }
        },
        x: {
          ticks: { color: '#909399', font: { size: 11 } },
          title: { display: true, text: 'Month', font: { size: 11 }, color: '#909399' },
          grid: { display: false }
        }
      }
    }
  });
}

function initDeviceAnalysisChart() {
  if (!deviceAnalysisCanvas.value) return;
  const ctx = deviceAnalysisCanvas.value.getContext('2d');
  deviceAnalysisInstance = new Chart(ctx, {
    type: 'bar',
    plugins: [barDataLabelsPlugin],
    data: {
      labels: ['202607', '202608', '202609', '202610'],
      datasets: [
        {
          label: 'Imported',
          data: [0, 0, 0, 0],
          backgroundColor: '#1890ff',
          barPercentage: 0.28,
          categoryPercentage: 0.6
        },
        {
          label: 'Activated',
          data: [0, 0, 0, 1],
          backgroundColor: '#f5222d',
          barPercentage: 0.28,
          categoryPercentage: 0.6
        },
        {
          label: 'Recharged',
          data: [0, 0, 0, 0],
          backgroundColor: '#00ba8b',
          barPercentage: 0.28,
          categoryPercentage: 0.6
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: { enabled: true }
      },
      scales: {
        y: {
          min: 0,
          max: 1,
          ticks: { stepSize: 0.2, color: '#909399', font: { size: 11 } },
          title: { display: true, text: 'Quantity', font: { size: 11 }, color: '#909399' },
          grid: { color: '#f5f5f5' }
        },
        x: {
          ticks: { color: '#909399', font: { size: 11 } },
          title: { display: true, text: 'Month', font: { size: 11 }, color: '#909399' },
          grid: { display: false }
        }
      }
    }
  });
}

function initModelPieChart() {
  if (!modelPieCanvas.value) return;
  const ctx = modelPieCanvas.value.getContext('2d');
  modelPieInstance = new Chart(ctx, {
    type: 'pie',
    data: {
      labels: ['C3600'],
      datasets: [
        {
          data: [100],
          backgroundColor: ['#00ba8b'],
          borderWidth: 0
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => ` C3600: 100% (1 Unit)`
          }
        }
      }
    }
  });
}

function initMap() {
  if (!devicesMapRef.value) return;

  // Center around Mediterranean / Egypt exactly matching reference screenshot media_1793008318677_0491b0a8.png
  mapInstance = L.map(devicesMapRef.value, {
    zoomControl: false,
    attributionControl: true,
    scrollWheelZoom: true,
    zoomAnimation: true,
    fadeAnimation: true,
    markerZoomAnimation: true,
    wheelDebounceTime: 40,
    wheelPxPerZoomLevel: 60
  }).setView([30.8, 31.2], 5);

  // Detailed online street map with subdomain sharding and responsive tile buffering
  const onlineStreetLayer = L.tileLayer(
    'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    {
      subdomains: ['a', 'b', 'c'],
      minZoom: 2,
      maxZoom: 19,
      maxNativeZoom: 19,
      keepBuffer: 8,
      updateWhenZooming: true,
      updateWhenIdle: false,
      updateInterval: 50,
      attribution: '&copy; OpenStreetMap contributors'
    }
  ).addTo(mapInstance);

  // Online Esri satellite imagery
  const earthSatelliteLayer = L.tileLayer(
    'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    {
      minZoom: 2,
      maxZoom: 19,
      maxNativeZoom: 19,
      keepBuffer: 8,
      updateWhenZooming: true,
      updateWhenIdle: false,
      updateInterval: 50,
      attribution: 'Tiles © Esri'
    }
  );

  // Transparent road overlay for Earth View
  const earthRoadsLayer = L.tileLayer(
    'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}',
    {
      minZoom: 2,
      maxZoom: 19,
      maxNativeZoom: 19,
      keepBuffer: 8,
      updateWhenZooming: true,
      updateWhenIdle: false,
      updateInterval: 50,
      opacity: 1,
      attribution: 'Roads © Esri'
    }
  );

  // Transparent place and street-name labels overlay for Earth View
  const earthPlacesLayer = L.tileLayer(
    'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
    {
      minZoom: 2,
      maxZoom: 19,
      maxNativeZoom: 19,
      keepBuffer: 8,
      updateWhenZooming: true,
      updateWhenIdle: false,
      updateInterval: 50,
      opacity: 1,
      attribution: 'Labels © Esri'
    }
  );

  const earthViewLayer = L.layerGroup([
    earthSatelliteLayer,
    earthRoadsLayer,
    earthPlacesLayer
  ]);

  // Egypt national border and governorate overlays
  const egyptBorderLayer = L.geoJSON(null, {
    style: {
      color: '#f4c542',
      weight: 3,
      opacity: 0.95,
      fillOpacity: 0
    }
  }).addTo(mapInstance);

  const governoratesLayer = L.geoJSON(null, {
    style: {
      color: '#b8d4e8',
      weight: 1.2,
      opacity: 0.85,
      fillOpacity: 0.015
    }
  }).addTo(mapInstance);

  const governorateLabels = L.layerGroup().addTo(mapInstance);

  const governorateArabicNames = {
    'Dakahlia': 'الدقهلية',
    'Red Sea': 'البحر الأحمر',
    'Beheira': 'البحيرة',
    'Faiyum': 'الفيوم',
    'Gharbia': 'الغربية',
    'Alexandria': 'الإسكندرية',
    'Ismailia': 'الإسماعيلية',
    'Giza': 'الجيزة',
    'Monufia': 'المنوفية',
    'Minya': 'المنيا',
    'Cairo': 'القاهرة',
    'Qalyubia': 'القليوبية',
    'New Valley': 'الوادي الجديد',
    'Suez': 'السويس',
    'Al Sharqia': 'الشرقية',
    'Aswan': 'أسوان',
    'Asyut': 'أسيوط',
    'Beni Suef': 'بني سويف',
    'Port Said': 'بورسعيد',
    'Damietta': 'دمياط',
    'South Sinai': 'جنوب سيناء',
    'Kafr el-Sheikh': 'كفر الشيخ',
    'Luxor': 'الأقصر',
    'Matrouh': 'مطروح',
    'Qena': 'قنا',
    'North Sinai': 'شمال سيناء',
    'Sohag': 'سوهاج'
  };

  fetch(`${import.meta.env.BASE_URL}maps/egypt-border.geojson`)
    .then(response => {
      if (!response.ok) throw new Error('Egypt border GeoJSON could not be loaded');
      return response.json();
    })
    .then(data => egyptBorderLayer.addData(data))
    .catch(error => console.error('Egypt border:', error));

  const updateGovernorateLabels = () => {
    const visible = mapInstance.getZoom() >= 6;
    governorateLabels.eachLayer(marker => marker.setOpacity(visible ? 1 : 0));
  };

  fetch(`${import.meta.env.BASE_URL}maps/egypt-governorates.geojson`)
    .then(response => {
      if (!response.ok) throw new Error('Governorates GeoJSON could not be loaded');
      return response.json();
    })
    .then(data => {
      governoratesLayer.addData(data);

      governoratesLayer.eachLayer(featureLayer => {
        const name = featureLayer.feature?.properties?.name_en;
        const arabicName = governorateArabicNames[name];
        if (!arabicName) return;

        const center = featureLayer.getBounds().getCenter();
        const labelIcon = L.divIcon({
          className: '',
          html: `<div style="color:#ffffff;font-size:13px;font-weight:700;white-space:nowrap;text-shadow:0 1px 3px #17212b,0 0 5px #17212b;pointer-events:none;direction:rtl">${arabicName}</div>`,
          iconSize: [100, 24],
          iconAnchor: [50, 12]
        });

        governorateLabels.addLayer(
          L.marker(center, {
            icon: labelIcon,
            interactive: false,
            keyboard: false
          })
        );
      });

      updateGovernorateLabels();
    })
    .catch(error => console.error('Governorates:', error));

  mapInstance.on('zoomend', updateGovernorateLabels);

  tsMapLayers = {
    street: onlineStreetLayer,
    satellite: earthViewLayer,
    border: egyptBorderLayer,
    govs: governoratesLayer,
    labels: governorateLabels
  };

  L.control.scale({ position: 'bottomleft', imperial: true, metric: true }).addTo(mapInstance);

  // Street and Earth map switcher with optional Egypt overlays
  L.control.layers({
    'Street Map': onlineStreetLayer,
    'Earth View (Satellite + Roads)': earthViewLayer
  }, {
    'Egypt Border': egyptBorderLayer,
    'Governorate Boundaries': governoratesLayer,
    'Arabic Governorate Names': governorateLabels
  }, { position: 'topright' }).addTo(mapInstance);

  // Move to Cairo at a supported zoom when satellite imagery is selected
  mapInstance.on('baselayerchange', function (event) {
    if (event.layer === earthViewLayer) {
      mapInstance.setView([30.0444, 31.2357], 12);
    }
  });

}

function zoomIn() {
  if (mapInstance) mapInstance.zoomIn();
}

function zoomOut() {
  if (mapInstance) mapInstance.zoomOut();
}


// --- TrackSolid Pro Presentation & Phase 2 Functional Logic (Zero Cloud Writes) ---
let tsMapLayers = null;
let refreshCountdownTimer = null;
let sessionTrackPolyline = null;
const sessionTrackHistory = new Map();

const refreshIntervalSec = ref(30);
const refreshCountdown = ref(30);
const deviceSearchInputRef = ref(null);
const globalSearchInputRef = ref(null);

const activeTopNav = ref('Monitor');
const activeLeftRail = ref('Objects');
const isAccountPanelCollapsed = ref(false);
const isDevicePanelCollapsed = ref(false);
const isDefaultGroupExpanded = ref(true);
const statusTab = ref('all');
const sortAsc = ref(true);
const sortMode = ref('name-asc');

const mapAddressQuery = ref('');
const mapStyleDropdownOpen = ref(false);
const activeBaseMap = ref('street');
const showEgyptBorder = ref(true);
const showGovBoundaries = ref(true);
const showGovLabels = ref(true);
const coordDmsMode = ref(true);

// Floating Popovers & Modals
const showGlobalSearchPopover = ref(false);
const globalSearchQuery = ref('');
const showBellPopover = ref(false);
const showUserMenuPopover = ref(false);
const showFilterPopover = ref(false);
const showSortPopover = ref(false);
const showRefreshMenu = ref(false);
const showProfilePrefsModal = ref(false);
const bellTab = ref('events');
const globalSettingsTab = ref('profile');
const showMapToolboxPopover = ref(false);
const measureModeActive = ref(false);
let measurePoints = [];
let measureLayerGroup = null;
const devPageImeiQuery = ref('');
const devPageIncludeSub = ref(true);
const accTreeFocus = ref('fox.co');
const accPageTypeFilter = ref('all');
const reportRailTab = ref('my');
const fleetAccountFilter = ref('all');

function openGlobalSettingsPage(tab = 'profile') {
  globalSettingsTab.value = tab;
  activeTopNav.value = 'GlobalSettings';
  closeFloatingMenus();
}

function toggleMeasureDistanceMode() {
  showMapToolboxPopover.value = false;
  if (!mapInstance) return;
  measureModeActive.value = !measureModeActive.value;
  if (!measureModeActive.value) {
    clearMeasureTool();
    return;
  }
  measurePoints = [];
  if (!measureLayerGroup) measureLayerGroup = L.layerGroup().addTo(mapInstance);
  mapInstance.on('click', onMeasureMapClick);
  showToast('Distance ruler active: click points on the map (click ruler again to finish)');
}

function onMeasureMapClick(e) {
  if (!measureModeActive.value || !mapInstance || !measureLayerGroup) return;
  measurePoints.push(e.latlng);
  L.circleMarker(e.latlng, { radius: 4, color: '#3b7aff', fillColor: '#fff', fillOpacity: 1, weight: 2 }).addTo(measureLayerGroup);
  if (measurePoints.length >= 2) {
    let totalMeters = 0;
    for (let i = 1; i < measurePoints.length; i++) {
      totalMeters += measurePoints[i - 1].distanceTo(measurePoints[i]);
    }
    L.polyline(measurePoints, { color: '#3b7aff', weight: 3, dashArray: '6 4' }).addTo(measureLayerGroup);
    const label = sceneSettings.value.distanceUnit === 'mi'
      ? `${(totalMeters / 1609.344).toFixed(2)} mi`
      : (totalMeters >= 1000 ? `${(totalMeters / 1000).toFixed(2)} km` : `${Math.round(totalMeters)} m`);
    L.popup({ closeButton: false }).setLatLng(e.latlng).setContent(`<strong>Distance: ${label}</strong>`).openOn(mapInstance);
  }
}

function clearMeasureTool() {
  if (mapInstance) mapInstance.off('click', onMeasureMapClick);
  if (measureLayerGroup) measureLayerGroup.clearLayers();
  measurePoints = [];
}

function exportAllInventoryCsv() {
  const prevAcc = subpageAccountFilter.value;
  const prevQ = devPageQuery.value;
  const prevImei = devPageImeiQuery.value;
  subpageAccountFilter.value = 'all';
  devPageQuery.value = '';
  devPageImeiQuery.value = '';
  exportInventoryCsv();
  subpageAccountFilter.value = prevAcc;
  devPageQuery.value = prevQ;
  devPageImeiQuery.value = prevImei;
}
const openDeviceMenuKey = ref(null);
const openGroupMenuId = ref(null);
const toastMessage = ref('');
let toastTimer = null;

function showToast(msg) {
  toastMessage.value = msg;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toastMessage.value = ''; }, 2400);
}

function closeFloatingMenus() {
  showGlobalSearchPopover.value = false;
  showBellPopover.value = false;
  showUserMenuPopover.value = false;
  showFilterPopover.value = false;
  showSortPopover.value = false;
  showRefreshMenu.value = false;
  showMapToolboxPopover.value = false;
  mapStyleDropdownOpen.value = false;
  openDeviceMenuKey.value = null;
  openGroupMenuId.value = null;
}

// Advanced Filter State
const advFilterState = ref('all');
const advFilterIcon = ref('all');
const advFilterVisibility = ref('all');
const hasActiveAdvancedFilters = computed(() =>
  advFilterState.value !== 'all' || advFilterIcon.value !== 'all' || advFilterVisibility.value !== 'all'
);
function resetAdvancedFilters() {
  advFilterState.value = 'all';
  advFilterIcon.value = 'all';
  advFilterVisibility.value = 'all';
  statusTab.value = 'all';
}

function applySortMode(mode) {
  sortMode.value = mode;
  sortAsc.value = mode === 'name-asc';
  showSortPopover.value = false;
}

function setRefreshInterval(sec) {
  refreshIntervalSec.value = sec;
  refreshCountdown.value = sec;
  showRefreshMenu.value = false;
}

// Scene & Unit Preferences (Per-Account Isolated & persisted in localStorage)
const defaultScenePrefs = () => ({
  showMapDeviceLabels: false,
  distanceUnit: 'km',
  coordDmsMode: true,
});
const accountPrefsByAccount = ref({});
try {
  const savedByAcc = JSON.parse(localStorage.getItem('ts-account-prefs-by-account') || 'null');
  if (savedByAcc && typeof savedByAcc === 'object') {
    accountPrefsByAccount.value = savedByAcc;
  }
} catch {}

const sceneSettings = ref({
  showMapDeviceLabels: false,
  distanceUnit: 'km',
});

function loadAccountPreferences(accKey) {
  const key = accKey || 'fox.co';
  const stored = accountPrefsByAccount.value[key] || defaultScenePrefs();
  sceneSettings.value = {
    showMapDeviceLabels: !!stored.showMapDeviceLabels,
    distanceUnit: stored.distanceUnit === 'mi' ? 'mi' : 'km',
  };
  coordDmsMode.value = typeof stored.coordDmsMode === 'boolean' ? stored.coordDmsMode : true;
}

loadAccountPreferences('fox.co');

function saveSceneSettings(withToast = true) {
  const key = selectedAccount.value === 'all' ? 'fox.co' : selectedAccount.value;
  accountPrefsByAccount.value = {
    ...accountPrefsByAccount.value,
    [key]: {
      showMapDeviceLabels: !!sceneSettings.value.showMapDeviceLabels,
      distanceUnit: sceneSettings.value.distanceUnit === 'mi' ? 'mi' : 'km',
      coordDmsMode: !!coordDmsMode.value,
    },
  };
  localStorage.setItem('ts-account-prefs-by-account', JSON.stringify(accountPrefsByAccount.value));
  if (withToast) {
    const label = getAccountDisplayName(key, key);
    showToast(`Preferences saved for ${label}`);
  }
}

function formatSpeedValue(kmh) {
  const n = Number(kmh) || 0;
  return sceneSettings.value.distanceUnit === 'mi' ? Math.round(n * 0.621371) : Math.round(n);
}

function formatMileageDisplay(val) {
  const n = Number(val);
  if (!Number.isFinite(n) || n <= 0) return '-';
  const km = n >= 100000 ? n / 1000 : n;
  if (sceneSettings.value.distanceUnit === 'mi') {
    return `${(km * 0.621371).toFixed(1)} mi`;
  }
  return `${km.toFixed(1)} km`;
}

// Lazy-loaded Session Caches for Subaccounts & Full Device Inventory (Zero redundant calls!)
const subaccountsApiCache = ref(null);
const subaccountsLoading = ref(false);
const allDevicesInventoryMap = ref({});
const inventoryLoading = ref(false);
let inventoryFetchedOnce = false;

async function ensureSubaccountsLoaded() {
  if (subaccountsApiCache.value || subaccountsLoading.value) return;
  subaccountsLoading.value = true;
  try {
    const res = await fetch('/api/tracksolid/subaccounts');
    if (res.ok) {
      const json = await res.json();
      if (Array.isArray(json.result)) {
        subaccountsApiCache.value = json.result;
      }
    }
  } catch (e) {
    console.warn('Subaccounts fetch warning:', e.message);
  } finally {
    subaccountsLoading.value = false;
  }
}

async function ensureInventoryLoaded() {
  if (inventoryFetchedOnce || inventoryLoading.value) return;
  inventoryLoading.value = true;
  try {
    const res = await fetch('/api/tracksolid/all-devices');
    if (res.ok) {
      const json = await res.json();
      const list = json?.result?.devices;
      if (Array.isArray(list)) {
        const next = { ...allDevicesInventoryMap.value };
        list.forEach(d => {
          if (d.imei) next[String(d.imei)] = d;
        });
        allDevicesInventoryMap.value = next;
        inventoryFetchedOnce = true;
      }
    }
  } catch (e) {
    console.warn('Inventory fetch warning:', e.message);
  } finally {
    inventoryLoading.value = false;
  }
}

function getInventoryForImei(imei) {
  return allDevicesInventoryMap.value[String(imei || '')] || {};
}

// Top Nav & Left Rail Navigation
const tsTopNavItems = [
  { key: 'Monitor', label: 'Monitor', icon: 'icon-monitor' },
  { key: 'Report', label: 'Report', icon: 'icon-reports' },
  { key: 'Device', label: 'Device', icon: 'icon-devices' },
  { key: 'Account', label: 'Account', icon: 'icon-account' },
  { key: 'Video', label: 'Video', icon: 'icon-video' },
  { key: 'Fleet', label: 'Fleet', icon: 'icon-fleet' },
];

const tsLeftRailItems = [
  { key: 'Objects', label: 'Objects', icon: 'icon-car' },
  { key: 'Alerts', label: 'Alerts', icon: 'icon-alerts' },
  { key: 'Tracks', label: 'Tracks', icon: 'icon-tracks' },
  { key: 'Multi-track', label: 'Multi-track', icon: 'icon-multitrack' },
  { key: 'Scene', label: 'Scene Se...', icon: 'icon-scene' },
];

function switchTopNav(key) {
  activeTopNav.value = key;
  closeFloatingMenus();
  if (key === 'Monitor') {
    nextTick(() => setTimeout(() => mapInstance?.invalidateSize(), 120));
  } else if (key === 'Account') {
    ensureSubaccountsLoaded();
  } else if (key === 'Device' || key === 'Report' || key === 'Fleet' || key === 'Video') {
    ensureInventoryLoaded();
  }
}

function handleLeftRailClick(key) {
  activeLeftRail.value = key;
  isDevicePanelCollapsed.value = false;
  if (key === 'Alerts') ensureInventoryLoaded();
  nextTick(() => setTimeout(() => mapInstance?.invalidateSize(), 150));
}

// Local Account Display Overrides (Safe Browser Storage Only)
const accountLocalOverrides = ref({});
try {
  accountLocalOverrides.value = JSON.parse(localStorage.getItem('ts-account-overrides') || '{}');
} catch {
  accountLocalOverrides.value = {};
}

function getAccountDisplayName(target, fallbackName) {
  return accountLocalOverrides.value[target]?.displayName || fallbackName || target;
}

function getAccountMergedField(target, field, apiVal) {
  const ov = accountLocalOverrides.value[target];
  if (ov && ov[field] !== undefined && ov[field] !== '') return ov[field];
  return apiVal || '';
}

const editingAccountModal = ref(null);
async function openAccountEditModal(targetAccount) {
  await ensureSubaccountsLoaded();
  const isRoot = targetAccount === 'fox.co';
  const apiRow = isRoot
    ? { account: 'fox.co', name: 'fox.co', userId: '267789', parentId: '-', type: 8, language: 'ar', companyName: 'FOX.CO', phone: '', email: '', address: '', remark: '' }
    : (subaccountsApiCache.value || []).find(a => a.account === targetAccount) ||
      { account: targetAccount, name: accountOptions.find(o => o.target === targetAccount)?.name || targetAccount, userId: '-', parentId: '267789', type: targetAccount === 'cam.fox' ? 8 : 9, language: 'ar' };

  const ov = accountLocalOverrides.value[targetAccount] || {};
  editingAccountModal.value = {
    loginAccount: apiRow.account,
    parentAccount: isRoot ? 'Root Distributor' : 'fox.co (ID: 267789)',
    userId: String(apiRow.userId || '-'),
    accountTypeLabel: Number(apiRow.type) === 8 ? 'Distributor' : 'End User',
    displayName: ov.displayName || apiRow.name || targetAccount,
    companyName: ov.companyName ?? (apiRow.companyName || ''),
    phone: ov.phone ?? (apiRow.phone || ''),
    email: ov.email ?? (apiRow.email || ''),
    language: ov.language || apiRow.language || 'ar',
    address: ov.address ?? (apiRow.address || ''),
    remark: ov.remark ?? (apiRow.remark || ''),
  };
}

function saveAccountEditModal() {
  if (!editingAccountModal.value) return;
  const m = editingAccountModal.value;
  accountLocalOverrides.value = {
    ...accountLocalOverrides.value,
    [m.loginAccount]: {
      displayName: m.displayName.trim() || m.loginAccount,
      companyName: m.companyName.trim(),
      phone: m.phone.trim(),
      email: m.email.trim(),
      language: m.language,
      address: m.address.trim(),
      remark: m.remark.trim(),
    },
  };
  localStorage.setItem('ts-account-overrides', JSON.stringify(accountLocalOverrides.value));
  editingAccountModal.value = null;
  vehicleListVersion.value++;
  showToast('Account details saved locally');
}

function resetAccountLocalOverride(loginAccount) {
  const next = { ...accountLocalOverrides.value };
  delete next[loginAccount];
  accountLocalOverrides.value = next;
  localStorage.setItem('ts-account-overrides', JSON.stringify(next));
  editingAccountModal.value = null;
  showToast('Restored original account values');
}

// Custom Device Groups & Group Assignments (Local Browser Storage)
const customGroups = ref([]);
const deviceGroupAssignments = ref({});
const collapsedGroupIds = ref([]);
try {
  customGroups.value = JSON.parse(localStorage.getItem('ts-custom-groups') || '[]');
  deviceGroupAssignments.value = JSON.parse(localStorage.getItem('ts-device-groups') || '{}');
} catch {}

const groupModalMode = ref(null);
const newGroupNameInput = ref('');
const moveGroupVehicle = ref(null);
const moveTargetGroupId = ref('default');
const selectedDeviceImeis = ref([]);

const allFilteredDevicesSelected = computed(() => {
  const rows = filteredInventoryRows.value;
  return rows.length > 0 && rows.every(r => selectedDeviceImeis.value.includes(r.imei));
});

function toggleSelectAllFilteredDevices(checked) {
  if (checked) {
    selectedDeviceImeis.value = filteredInventoryRows.value.map(r => r.imei);
  } else {
    selectedDeviceImeis.value = [];
  }
}

function openAddGroupModal() {
  newGroupNameInput.value = '';
  groupModalMode.value = 'add';
}

function openBatchSetGroupModal() {
  if (selectedDeviceImeis.value.length === 0) {
    if (customGroups.value.length === 0) {
      openAddGroupModal();
    } else {
      showToast('Select one or more devices using the table checkboxes first');
    }
    return;
  }
  moveTargetGroupId.value = customGroups.value[0]?.id || 'default';
  groupModalMode.value = 'batch-move';
}

function openMoveGroupDialog(vehicle) {
  moveGroupVehicle.value = vehicle;
  moveTargetGroupId.value = deviceGroupAssignments.value[vehicle.imei] || 'default';
  groupModalMode.value = 'move';
}

function confirmGroupModal() {
  if (groupModalMode.value === 'add') {
    const name = newGroupNameInput.value.trim();
    if (!name) return;
    customGroups.value = [...customGroups.value, { id: 'grp_' + Date.now(), name }];
    localStorage.setItem('ts-custom-groups', JSON.stringify(customGroups.value));
    showToast(`Group "${name}" created`);
  } else if (groupModalMode.value === 'move' && moveGroupVehicle.value) {
    const imei = moveGroupVehicle.value.imei;
    const next = { ...deviceGroupAssignments.value };
    if (moveTargetGroupId.value === 'default') delete next[imei];
    else next[imei] = moveTargetGroupId.value;
    deviceGroupAssignments.value = next;
    localStorage.setItem('ts-device-groups', JSON.stringify(next));
    showToast('Device moved to group');
  } else if (groupModalMode.value === 'batch-move' && selectedDeviceImeis.value.length > 0) {
    const next = { ...deviceGroupAssignments.value };
    selectedDeviceImeis.value.forEach(imei => {
      if (moveTargetGroupId.value === 'default') delete next[imei];
      else next[imei] = moveTargetGroupId.value;
    });
    deviceGroupAssignments.value = next;
    localStorage.setItem('ts-device-groups', JSON.stringify(next));
    const count = selectedDeviceImeis.value.length;
    selectedDeviceImeis.value = [];
    showToast(`Assigned ${count} device(s) to group`);
  }
  groupModalMode.value = null;
}

function renameCustomGroup(grp) {
  const nextName = window.prompt('Rename group:', grp.name);
  if (!nextName || !nextName.trim()) return;
  customGroups.value = customGroups.value.map(g => g.id === grp.id ? { ...g, name: nextName.trim() } : g);
  localStorage.setItem('ts-custom-groups', JSON.stringify(customGroups.value));
}

function deleteCustomGroup(grpId) {
  customGroups.value = customGroups.value.filter(g => g.id !== grpId);
  const nextAssign = { ...deviceGroupAssignments.value };
  Object.keys(nextAssign).forEach(imei => {
    if (nextAssign[imei] === grpId) delete nextAssign[imei];
  });
  deviceGroupAssignments.value = nextAssign;
  localStorage.setItem('ts-custom-groups', JSON.stringify(customGroups.value));
  localStorage.setItem('ts-device-groups', JSON.stringify(nextAssign));
  showToast('Group removed');
}

function isGroupExpanded(id) {
  return !collapsedGroupIds.value.includes(id);
}

function toggleGroupExpand(id) {
  collapsedGroupIds.value = isGroupExpanded(id)
    ? [...collapsedGroupIds.value, id]
    : collapsedGroupIds.value.filter(x => x !== id);
}

function isWholeGroupHidden(grp) {
  return grp.vehicles.length > 0 && grp.vehicles.every(v => isFleetVehicleHidden(v));
}

function toggleGroupMapVisibility(grp) {
  const hide = !isWholeGroupHidden(grp);
  const ids = grp.vehicles.map(v => fleetVehicleId(v));
  if (hide) {
    fleetHiddenVehicles.value = [...new Set([...fleetHiddenVehicles.value, ...ids])];
  } else {
    const rm = new Set(ids);
    fleetHiddenVehicles.value = fleetHiddenVehicles.value.filter(x => !rm.has(x));
  }
  localStorage.setItem('gps-fleet-hidden', JSON.stringify(fleetHiddenVehicles.value));
  applyAccountFilter();
}

// Device Edit Modal & Local Device Notes
const deviceLocalNotes = ref({});
try {
  deviceLocalNotes.value = JSON.parse(localStorage.getItem('ts-device-notes') || '{}');
} catch {}

const editingDeviceModal = ref(null);
const deviceModalTab = ref('basic');

async function openDeviceEditModal(vehicle) {
  ensureInventoryLoaded();
  const imei = String(vehicle.imei || '');
  const raw = getVehicleRaw(vehicle);
  const inv = getInventoryForImei(imei);
  const notes = deviceLocalNotes.value[imei] || {};
  deviceModalTab.value = 'basic';
  editingDeviceModal.value = {
    imei,
    accountName: vehicle.accountName || inv.accountName || 'Bus100',
    customName: savedFleetNames[imei] || vehicle.name || inv.deviceName || imei,
    groupId: deviceGroupAssignments.value[imei] || 'default',
    mcType: inv.mcType || raw.mcType || '',
    iconCategory: tracksolidDeviceIcons[imei] || inv.vehicleIcon || raw.icon || 'Default',
    sim: inv.sim || '',
    iccid: raw.iccid || '',
    activationTime: inv.activationTime || '',
    expiration: inv.expiration || '',
    driverName: notes.driverName ?? (inv.driverName || ''),
    driverPhone: notes.driverPhone ?? (inv.driverPhone || ''),
    plateNumber: notes.plateNumber ?? (inv.vehicleNumber || ''),
    vin: notes.vin ?? (inv.carFrame || ''),
    remark: notes.remark ?? (inv.reMark || ''),
  };
}

function openDeviceEditByImei(invRow) {
  const liveMatch = allLoadedVehiclesList.value.find(v => v.imei === String(invRow.imei));
  if (liveMatch) {
    openDeviceEditModal(liveMatch);
    return;
  }
  const imei = String(invRow.imei);
  const notes = deviceLocalNotes.value[imei] || {};
  deviceModalTab.value = 'basic';
  editingDeviceModal.value = {
    imei,
    accountName: getAccountDisplayName(invRow.account, invRow.accountName),
    customName: savedFleetNames[imei] || invRow.deviceName || imei,
    groupId: deviceGroupAssignments.value[imei] || 'default',
    mcType: invRow.mcType || '',
    iconCategory: tracksolidDeviceIcons[imei] || invRow.vehicleIcon || 'Default',
    sim: invRow.sim || '',
    iccid: '',
    activationTime: invRow.activationTime || '',
    expiration: invRow.expiration || '',
    driverName: notes.driverName ?? (invRow.driverName || ''),
    driverPhone: notes.driverPhone ?? (invRow.driverPhone || ''),
    plateNumber: notes.plateNumber ?? (invRow.vehicleNumber || ''),
    vin: notes.vin ?? (invRow.carFrame || ''),
    remark: notes.remark ?? (invRow.reMark || ''),
  };
}

function saveDeviceEditModal() {
  if (!editingDeviceModal.value) return;
  const m = editingDeviceModal.value;
  if (m.customName && m.customName.trim()) {
    savedFleetNames[m.imei] = m.customName.trim();
    localStorage.setItem('gps-fleet-custom-names', JSON.stringify(savedFleetNames));
  }
  const nextGrp = { ...deviceGroupAssignments.value };
  if (m.groupId === 'default') delete nextGrp[m.imei];
  else nextGrp[m.imei] = m.groupId;
  deviceGroupAssignments.value = nextGrp;
  localStorage.setItem('ts-device-groups', JSON.stringify(nextGrp));

  deviceLocalNotes.value = {
    ...deviceLocalNotes.value,
    [m.imei]: {
      driverName: m.driverName.trim(),
      driverPhone: m.driverPhone.trim(),
      plateNumber: m.plateNumber.trim(),
      vin: m.vin.trim(),
      remark: m.remark.trim(),
    },
  };
  localStorage.setItem('ts-device-notes', JSON.stringify(deviceLocalNotes.value));
  vehicleListVersion.value++;
  if (selectedFleetVehicle.value && selectedFleetVehicle.value.imei === m.imei) {
    selectedFleetVehicle.value = sidebarVehicles.value.find(v => v.imei === m.imei) || selectedFleetVehicle.value;
  }
  editingDeviceModal.value = null;
  showToast('Device settings saved');
}

function resetDeviceLocalOverrides(imei) {
  delete savedFleetNames[imei];
  localStorage.setItem('gps-fleet-custom-names', JSON.stringify(savedFleetNames));
  const nextNotes = { ...deviceLocalNotes.value };
  delete nextNotes[imei];
  deviceLocalNotes.value = nextNotes;
  localStorage.setItem('ts-device-notes', JSON.stringify(nextNotes));
  vehicleListVersion.value++;
  editingDeviceModal.value = null;
  showToast('Restored original device name');
}

// Dashboard Setting Drawer Configuration (Exact 7-section TrackSolid Pro schema, Per-Account Isolated!)
function defaultDashboardSections() {
  return [
    {
      id: 'location',
      title: 'Location',
      enabled: true,
      open: true,
      fields: [
        { key: 'address', label: 'Address', enabled: true },
        { key: 'coordinates', label: 'Coordinates', enabled: true },
      ],
    },
    {
      id: 'device',
      title: 'Device',
      enabled: true,
      open: true,
      fields: [
        { key: 'gnss', label: 'GNSS', enabled: true },
        { key: 'satellites', label: 'Visible satellites', enabled: true },
        { key: 'signal', label: 'Cellular signal strength', enabled: true },
        { key: 'camera', label: 'Camera condition', enabled: true },
        { key: 'storeCard', label: 'Memory card condition', enabled: true },
        { key: 'lastOnline', label: 'Last online', enabled: true },
        { key: 'lastFix', label: 'Last fix', enabled: true },
      ],
    },
    {
      id: 'activity',
      title: "Today's Activity",
      enabled: true,
      open: true,
      fields: [
        { key: 'todayMileage', label: "Today's mileage", enabled: true },
        { key: 'oil', label: 'Remaining fuel', enabled: true },
        { key: 'externalVoltage', label: 'Vehicle battery voltage', enabled: true },
        { key: 'battery', label: 'Internal battery strength', enabled: true },
        { key: 'charging', label: 'charging', enabled: true },
      ],
    },
    {
      id: 'vehicle',
      title: 'Vehicle',
      enabled: true,
      open: true,
      fields: [
        { key: 'driverName', label: 'Name', enabled: true },
        { key: 'contactNumber', label: 'Phone', enabled: true },
        { key: 'idNumber', label: 'ID', enabled: true },
        { key: 'vehicleBrand', label: 'Make', enabled: true },
        { key: 'vehicleModel', label: 'Model', enabled: true },
        { key: 'plateNO', label: 'License plate', enabled: true },
        { key: 'vin', label: 'VIN', enabled: true },
        { key: 'sn', label: 'SN', enabled: true },
        { key: 'mileage', label: 'Device accumulated mileage', enabled: true },
        { key: 'peopleCounter', label: 'Passenger flow', enabled: false },
      ],
    },
    {
      id: 'vehicleData',
      title: 'Vehicle status data',
      enabled: true,
      open: false,
      fields: [
        { key: 'lastUpdate', label: 'Last update', enabled: true },
        { key: 'odometer', label: 'Odometer reading', enabled: true },
        { key: 'accumulatedMileage', label: 'Device accumulated mileage', enabled: true },
        { key: 'remainingFuel', label: 'Remaining fuel', enabled: true },
        { key: 'remainingFuelPct', label: 'Remaining fuel(%)', enabled: false },
        { key: 'coolantTemp', label: 'Coolant temperature', enabled: true },
        { key: 'batteryVoltage', label: 'Vehicle battery voltage', enabled: true },
        { key: 'rpm', label: 'Instantaneous RPM', enabled: true },
        { key: 'currentSpeed', label: 'Current Speed', enabled: true },
        { key: 'uploadedOn', label: 'Uploaded on', enabled: true },
        { key: 'details', label: 'Details', enabled: true },
      ],
    },
    {
      id: 'more',
      title: 'More',
      enabled: true,
      open: false,
      fields: [
        { key: 'kc208s', label: 'KC208 remote control', enabled: false },
        { key: 'humiture', label: 'Temperature and humidity', enabled: true },
        { key: 'doorState', label: 'Door status', enabled: true },
        { key: 'airConditioner', label: 'Air conditioner state', enabled: true },
      ],
    },
    {
      id: 'tirePressure',
      title: 'Tire Pressure Monitoring',
      enabled: false,
      open: false,
      fields: [
        { key: 'tirePressure', label: 'Tire Pressure Monitoring', enabled: false },
        { key: 'tirePressureTime', label: 'Sync Time', enabled: false },
      ],
    },
  ];
}

function isValidDashboardConfig(cfg) {
  return (
    Array.isArray(cfg) &&
    cfg.length >= 4 &&
    cfg.every(s => s && typeof s.id === 'string' && Array.isArray(s.fields))
  );
}

const dashboardConfigsByAccount = ref({});
try {
  const savedMap = JSON.parse(localStorage.getItem('ts-dashboard-settings-by-account') || 'null');
  if (savedMap && typeof savedMap === 'object') {
    const clean = {};
    Object.entries(savedMap).forEach(([accKey, cfg]) => {
      if (isValidDashboardConfig(cfg)) clean[accKey] = cfg;
    });
    dashboardConfigsByAccount.value = clean;
  }
} catch {}

const activeDashboardAccountKey = computed(() => {
  if (selectedFleetVehicle.value?.accountTarget) {
    return selectedFleetVehicle.value.accountTarget;
  }
  return selectedAccount.value === 'all' ? 'fox.co' : selectedAccount.value;
});

const dashboardConfig = computed(() => {
  const key = activeDashboardAccountKey.value;
  const saved = dashboardConfigsByAccount.value[key];
  return isValidDashboardConfig(saved) ? saved : defaultDashboardSections();
});

const showDashboardSettings = ref(false);
const dashboardSettingsTargetAccount = ref('fox.co');
const dashboardDraft = ref([]);

const dashboardSettingsTargetLabel = computed(() => {
  const key = dashboardSettingsTargetAccount.value || 'fox.co';
  if (key === 'fox.co') return getAccountDisplayName('fox.co', 'fox.co');
  const acc = accountOptions.find(a => a.target === key);
  return getAccountDisplayName(key, acc ? acc.name : key);
});

function openDashboardSettingsDrawer() {
  activeTopNav.value = 'Monitor';
  ensureInventoryLoaded();
  const targetKey = activeDashboardAccountKey.value || 'fox.co';
  dashboardSettingsTargetAccount.value = targetKey;
  const saved = dashboardConfigsByAccount.value[targetKey];
  const base = isValidDashboardConfig(saved) ? saved : defaultDashboardSections();
  dashboardDraft.value = JSON.parse(JSON.stringify(base));
  showDashboardSettings.value = true;
}

function isDashSectionAllChecked(sec) {
  return sec.fields.length > 0 && sec.fields.every(f => f.enabled);
}

function isDashSectionIndeterminate(sec) {
  const count = sec.fields.filter(f => f.enabled).length;
  return count > 0 && count < sec.fields.length;
}

function toggleDashSectionAll(sec, checked) {
  const nextVal = typeof checked === 'boolean' ? checked : !isDashSectionAllChecked(sec);
  sec.enabled = nextVal;
  sec.fields.forEach(f => { f.enabled = nextVal; });
}

function syncDashSectionParent(sec) {
  sec.enabled = sec.fields.some(f => f.enabled);
}

function moveDashSection(idx, delta) {
  const target = idx + delta;
  if (target < 0 || target >= dashboardDraft.value.length) return;
  const copy = [...dashboardDraft.value];
  const [moved] = copy.splice(idx, 1);
  copy.splice(target, 0, moved);
  dashboardDraft.value = copy;
}

function resetDashboardDraft() {
  dashboardDraft.value = defaultDashboardSections();
}

function saveDashboardSettings() {
  const key = dashboardSettingsTargetAccount.value || activeDashboardAccountKey.value || 'fox.co';
  dashboardConfigsByAccount.value = {
    ...dashboardConfigsByAccount.value,
    [key]: JSON.parse(JSON.stringify(dashboardDraft.value)),
  };
  localStorage.setItem('ts-dashboard-settings-by-account', JSON.stringify(dashboardConfigsByAccount.value));
  showDashboardSettings.value = false;
  showToast(`Dashboard settings saved for ${dashboardSettingsTargetLabel.value}`);
}

const activeDashboardSections = computed(() =>
  dashboardConfig.value.filter(s => s.fields.some(f => f.enabled))
);

function isDashFieldEnabled(secId, fieldKey) {
  const sec = dashboardConfig.value.find(s => s.id === secId);
  if (!sec) return false;
  const f = sec.fields.find(x => x.key === fieldKey);
  return !!f?.enabled;
}

function formatBatteryVoltageDisplay(raw) {
  if (!raw) return '-';
  if (raw.externalVoltage != null && raw.externalVoltage !== '') return `${raw.externalVoltage} V`;
  if (raw.batteryPowerVal != null && raw.batteryPowerVal !== '') return `${raw.batteryPowerVal} V`;
  if (raw.voltage != null && raw.voltage !== '') return `${raw.voltage} V`;
  return '-';
}

function hasVehicleStatusData(raw) {
  if (!raw) return false;
  return Boolean(raw.coolantTemp || raw.rpm || raw.obdData || raw.engineHours);
}

function hasExtendedSensorData(raw) {
  if (!raw) return false;
  return Boolean(raw.temp != null || raw.humidity != null || raw.doorStatus != null || raw.airConditioner != null);
}

const selectedDeviceInventory = computed(() => {
  const imei = selectedFleetVehicle.value?.imei;
  return imei ? getInventoryForImei(imei) : {};
});

const selectedDeviceNotes = computed(() => {
  const imei = selectedFleetVehicle.value?.imei;
  return imei ? (deviceLocalNotes.value[imei] || {}) : {};
});

// Account Ordering & Labels
const tsAccountDisplayOrder = [
  'HK-Bus100',
  'Captainx',
  'Fox40',
  'Sales.egy',
  'softwfox',
  'M3000',
  'egypt2026',
  'Egy200',
  'cam.fox',
  'private200',
];

const orderedFilteredAccounts = computed(() => {
  const q = accountSearch.value.trim().toLowerCase();
  return accountOptions
    .filter(acc => {
      if (!q) return true;
      const disp = getAccountDisplayName(acc.target, acc.name).toLowerCase();
      return disp.includes(q) || acc.name.toLowerCase().includes(q) || acc.target.toLowerCase().includes(q);
    })
    .sort((a, b) => {
      const ia = tsAccountDisplayOrder.indexOf(a.target);
      const ib = tsAccountDisplayOrder.indexOf(b.target);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });
});

const foxRootStatsLabel = computed(() => {
  vehicleListVersion.value;
  const totalLoaded = realVehicleMarkers.length + otherAccountMarkers.length;
  return totalLoaded > 0 ? `Stock71/Total${Math.max(351, totalLoaded)}` : 'Stock71/Total351';
});

const currentDevicePanelTitle = computed(() => {
  vehicleListVersion.value;
  if (selectedAccount.value === 'all') {
    return `${getAccountDisplayName('fox.co', 'fox.co')}(${foxRootStatsLabel.value})`;
  }
  const acc = accountOptions.find(item => item.target === selectedAccount.value);
  const name = getAccountDisplayName(selectedAccount.value, acc ? acc.name : selectedAccountName.value);
  const cnt = sidebarVehicles.value.length;
  return `${name}(${cnt}/${cnt})`;
});

function formatAccountCountPair(target) {
  const c = getAccountVehicleCount(target);
  return `${c}/${c}`;
}

function selectFoxRootAccount() {
  if (!accountParentExpanded.value) accountParentExpanded.value = true;
  selectAccount('all');
}

function toggleGlobalSearchPopover() {
  showGlobalSearchPopover.value = !showGlobalSearchPopover.value;
  showBellPopover.value = false;
  showUserMenuPopover.value = false;
  if (showGlobalSearchPopover.value) {
    ensureInventoryLoaded();
    nextTick(() => globalSearchInputRef.value?.focus());
  }
}

function toggleBellPopover() {
  showBellPopover.value = !showBellPopover.value;
  showGlobalSearchPopover.value = false;
  showUserMenuPopover.value = false;
}

function toggleUserMenuPopover() {
  showUserMenuPopover.value = !showUserMenuPopover.value;
  showGlobalSearchPopover.value = false;
  showBellPopover.value = false;
}

function openAlertsRailFromBell() {
  showBellPopover.value = false;
  switchTopNav('Monitor');
  handleLeftRailClick('Alerts');
}

function toggleAccountPanel() {
  isAccountPanelCollapsed.value = !isAccountPanelCollapsed.value;
  nextTick(() => setTimeout(() => mapInstance?.invalidateSize(), 150));
}

function toggleDevicePanel() {
  isDevicePanelCollapsed.value = !isDevicePanelCollapsed.value;
  nextTick(() => setTimeout(() => mapInstance?.invalidateSize(), 150));
}

// Vehicle Iconfont & Status Helpers
const tsCategoryToIconfont = {
  automobile: 'icon-device-car',
  bus: 'icon-device-bus',
  truck: 'icon-device-truck',
  schoolBus: 'icon-device-schoolbuss',
  pickup: 'icon-device-pickups',
  tricycle: 'icon-device-tricycles',
  taxi: 'icon-device-taxi',
  policeCar: 'icon-device-policecars',
};

function getDeviceCategory(vehicle) {
  const imei = String(vehicle?.imei || '');
  return Object.prototype.hasOwnProperty.call(tracksolidDeviceIcons, imei)
    ? tracksolidDeviceIcons[imei]
    : (vehicle?.marker?.options?.vehicleData?.icon || vehicle?.marker?.options?.vehicleData?.vehicleIcon || 'automobile');
}

function getDeviceIconClass(vehicle) {
  return tsCategoryToIconfont[getDeviceCategory(vehicle)] || 'icon-device-car';
}

function getVehicleRaw(vehicle) {
  return vehicle?.marker?.options?.vehicleData || {};
}

function isVehicleExpired(vehicle) {
  const imei = String(vehicle?.imei || '');
  const inv = imei ? allDevicesInventoryMap.value[imei] : null;
  const exp = inv?.expiration;
  if (!exp || exp === '-') return false;
  const parsed = Date.parse(String(exp).trim().replace(' ', 'T'));
  return !Number.isNaN(parsed) && parsed < Date.now();
}

function getVehicleStateClass(vehicle) {
  const d = getVehicleRaw(vehicle);
  if (String(d.activationFlag) === '0' || isVehicleExpired(vehicle)) return 'notactive';
  const st = String(d.status ?? '').trim().toLowerCase();
  if (st === '0' || st === 'offline') return 'offline';
  const spd = Number(d.speed);
  if (Number.isFinite(spd) && spd > 0) return 'online';
  if (String(d.accStatus) === '1') return 'idling';
  return 'parking';
}

function isVehicleOnlineGroup(vehicle) {
  const cls = getVehicleStateClass(vehicle);
  return cls === 'online' || cls === 'parking' || cls === 'idling';
}

const onlineVehiclesCount = computed(() => {
  vehicleListVersion.value;
  return sidebarVehicles.value.filter(v => isVehicleOnlineGroup(v)).length;
});

const offlineVehiclesCount = computed(() => {
  vehicleListVersion.value;
  return sidebarVehicles.value.filter(v => getVehicleStateClass(v) === 'offline').length;
});

const favoriteVehiclesCount = computed(() =>
  sidebarVehicles.value.filter(v => isFleetFavorite(v)).length
);

const displayedVehicles = computed(() => {
  let list = filteredVehicles.value.map(v => ({
    ...v,
    accountName: getAccountDisplayName(v.marker?.options?.vehicleAccount || 'HK-Bus100', v.accountName),
  }));

  if (statusTab.value === 'online') list = list.filter(v => isVehicleOnlineGroup(v));
  else if (statusTab.value === 'favorites') list = list.filter(v => isFleetFavorite(v));
  else if (statusTab.value === 'offline') list = list.filter(v => !isVehicleOnlineGroup(v));

  if (advFilterState.value !== 'all') {
    list = list.filter(v => getVehicleStateClass(v) === advFilterState.value);
  }
  if (advFilterIcon.value !== 'all') {
    list = list.filter(v => getDeviceCategory(v) === advFilterIcon.value);
  }
  if (advFilterVisibility.value === 'visible') {
    list = list.filter(v => !isFleetVehicleHidden(v));
  } else if (advFilterVisibility.value === 'hidden') {
    list = list.filter(v => isFleetVehicleHidden(v));
  }

  const sorted = [...list];
  if (sortMode.value === 'name-asc') sorted.sort((a, b) => a.name.localeCompare(b.name, 'ar'));
  else if (sortMode.value === 'name-desc') sorted.sort((a, b) => b.name.localeCompare(a.name, 'ar'));
  else if (sortMode.value === 'speed-desc') sorted.sort((a, b) => getVehicleSpeedNum(b) - getVehicleSpeedNum(a));
  else if (sortMode.value === 'time-desc') sorted.sort((a, b) => getVehicleGpsTime(b).localeCompare(getVehicleGpsTime(a)));

  return sorted;
});

const groupedDisplayedVehicles = computed(() => {
  const customMap = new Map(customGroups.value.map(g => [g.id, { id: g.id, name: g.name, isDefault: false, vehicles: [] }]));
  const defGroup = { id: 'default', name: 'Default group', isDefault: true, vehicles: [] };

  displayedVehicles.value.forEach(v => {
    const gid = deviceGroupAssignments.value[v.imei];
    if (gid && customMap.has(gid)) customMap.get(gid).vehicles.push(v);
    else defGroup.vehicles.push(v);
  });

  return [defGroup, ...customMap.values()];
});

const areAllFilteredHidden = computed(() =>
  displayedVehicles.value.length > 0 && displayedVehicles.value.every(v => isFleetVehicleHidden(v))
);

function toggleAllDisplayedVisibility() {
  const hideAll = !areAllFilteredHidden.value;
  const ids = displayedVehicles.value.map(v => fleetVehicleId(v));
  if (hideAll) {
    fleetHiddenVehicles.value = [...new Set([...fleetHiddenVehicles.value, ...ids])];
  } else {
    const rm = new Set(ids);
    fleetHiddenVehicles.value = fleetHiddenVehicles.value.filter(id => !rm.has(id));
  }
  localStorage.setItem('gps-fleet-hidden', JSON.stringify(fleetHiddenVehicles.value));
  applyAccountFilter();
}

function getVehicleGpsTime(vehicle) {
  const d = getVehicleRaw(vehicle);
  const raw = d.gpsTime || '';
  if (!raw || raw === 'غير متاح') return '-';
  if (vehicle?.marker?.options?.vehicleAccount && vehicle.marker.options.vehicleAccount !== 'HK-Bus100') {
    return addTwoHoursToGpsTime(String(raw));
  }
  return String(raw);
}

function getVehicleSpeedNum(vehicle) {
  const d = getVehicleRaw(vehicle);
  const spd = Number(d.speed);
  if (Number.isFinite(spd)) return Math.round(spd);
  const m = String(d.speedText || '').match(/([0-9]+(?:\.[0-9]+)?)/);
  return m ? Math.round(Number(m[1])) : 0;
}

function getVehicleStatLabel(vehicle) {
  const cls = getVehicleStateClass(vehicle);
  if (cls === 'notactive') return isVehicleExpired(vehicle) ? 'Expired' : 'Inactive';
  const spd = getVehicleSpeedNum(vehicle);
  if (cls === 'online' && spd > 0) {
    const unit = sceneSettings.value.distanceUnit === 'mi' ? 'mph' : 'km/h';
    return `${formatSpeedValue(spd)}${unit}`;
  }
  const ts = getVehicleGpsTime(vehicle);
  if (ts && ts !== '-') {
    const parsed = Date.parse(ts.replace(' ', 'T'));
    if (!Number.isNaN(parsed)) {
      const diffMin = Math.max(1, Math.floor((Date.now() - parsed) / 60000));
      if (diffMin < 60) return `${diffMin}min`;
      if (diffMin < 1440) return `${Math.floor(diffMin / 60)}hr+`;
      return `${Math.floor(diffMin / 1440)}d+`;
    }
  }
  return `0${sceneSettings.value.distanceUnit === 'mi' ? 'mph' : 'km/h'}`;
}

const selectedVehicleRawData = computed(() => {
  vehicleListVersion.value;
  return selectedFleetVehicle.value?.marker?.options?.vehicleData || {};
});

function getDrawerStateTitle(vehicle) {
  const cls = getVehicleStateClass(vehicle);
  if (cls === 'online') return 'Moving';
  if (cls === 'idling') return 'Idling';
  if (cls === 'offline') return 'Offline';
  if (cls === 'notactive') return isVehicleExpired(vehicle) ? 'Expired' : 'Inactive';
  return 'Parked';
}

function getDrawerAccText(vehicle) {
  const d = getVehicleRaw(vehicle);
  return String(d.accStatus) === '1' ? 'ACC: ON' : 'ACC: OFF';
}

function getDrawerAddress(vehicle) {
  vehicleListVersion.value;
  const m = vehicle?.marker;
  if (m && !hasValidGpsFix(m)) return 'No valid GPS location (device inactive)';
  const d = getVehicleRaw(vehicle);
  return m?.options?.vehicleAddress || d.locDesc || d.address || 'جارٍ تحديد العنوان...';
}

function toDms(deg, isLat) {
  const num = Number(deg);
  if (!Number.isFinite(num)) return '-';
  const dir = isLat ? (num >= 0 ? 'N' : 'S') : (num >= 0 ? 'E' : 'W');
  const abs = Math.abs(num);
  const d = Math.floor(abs);
  const mFloat = (abs - d) * 60;
  const m = Math.floor(mFloat);
  const s = ((mFloat - m) * 60).toFixed(2);
  return `${d}°${String(m).padStart(2, '0')}'${String(s).padStart(5, '0')}"${dir}`;
}

function getFormattedCoordinates(vehicle) {
  const ll = vehicle?.marker?.getLatLng?.();
  if (!ll) return '-';
  if (isZeroCoords(ll.lat, ll.lng)) return 'No valid GPS fix (0, 0)';
  if (coordDmsMode.value) {
    return `${toDms(ll.lat, true)},${toDms(ll.lng, false)}`;
  }
  return `${ll.lat.toFixed(6)}, ${ll.lng.toFixed(6)}`;
}

function getSignalLabel(sig) {
  const n = Number(sig);
  if (!Number.isFinite(n)) return 'Normal';
  if (n >= 4) return 'Strong';
  if (n === 3) return 'Good';
  if (n === 2) return 'Weak';
  return 'Extremely poor';
}

function getSignalClass(sig) {
  const n = Number(sig);
  if (!Number.isFinite(n)) return 'bars-3';
  if (n >= 4) return 'bars-4';
  if (n === 3) return 'bars-3';
  if (n === 2) return 'bars-2';
  return 'bars-1';
}

function getDrawerLastOnline(vehicle) {
  const d = getVehicleRaw(vehicle);
  if (d.hbTime) return addTwoHoursToGpsTime(String(d.hbTime));
  return getVehicleGpsTime(vehicle);
}

// All Loaded Vehicles Across Every Account (for Global Search, Alerts, Fleet, Reports)
const allLoadedVehiclesList = computed(() => {
  vehicleListVersion.value;
  return [...realVehicleMarkers, ...otherAccountMarkers].map(marker => {
    const data = marker.options.vehicleData || {};
    const imei = String(marker.options.vehicleImei || '');
    const account = marker.options.vehicleAccount || 'HK-Bus100';
    const accountInfo = accountOptions.find(item => item.target === account);
    const originalName = data.deviceName || data.driverName || imei || 'Vehicle';
    return {
      key: marker.options.vehicleKey || imei,
      imei,
      marker,
      accountTarget: account,
      name: savedFleetNames[imei] || originalName,
      originalName,
      accountName: getAccountDisplayName(account, accountInfo ? accountInfo.name : 'Bus100'),
    };
  });
});

const globalSearchResults = computed(() => {
  const q = globalSearchQuery.value.trim().toLowerCase();
  const pool = allLoadedVehiclesList.value;
  if (!q) return pool.slice(0, 12);
  return pool.filter(v => {
    const inv = getInventoryForImei(v.imei);
    return (
      v.name.toLowerCase().includes(q) ||
      v.imei.toLowerCase().includes(q) ||
      v.accountName.toLowerCase().includes(q) ||
      String(inv.mcType || '').toLowerCase().includes(q) ||
      String(inv.sim || '').toLowerCase().includes(q)
    );
  }).slice(0, 25);
});

function jumpToVehicleFromAnywhere(v) {
  showGlobalSearchPopover.value = false;
  activeTopNav.value = 'Monitor';
  activeLeftRail.value = 'Objects';
  if (selectedAccount.value !== 'all' && selectedAccount.value !== v.accountTarget) {
    selectedAccount.value = 'all';
    selectedAccountName.value = 'كل الحسابات';
    applyAccountFilter();
  }
  nextTick(() => {
    mapInstance?.invalidateSize();
    selectFleetVehicle(v);
  });
}

function jumpToImeiOnMap(imei) {
  const match = allLoadedVehiclesList.value.find(v => v.imei === String(imei));
  if (match) {
    jumpToVehicleFromAnywhere(match);
  } else {
    showToast('No live GPS coordinates reported yet for IMEI ' + imei);
  }
}

// Alerts / Exceptions Computed from Real Telemetry
const alertFilterType = ref('all');
const derivedAlertItems = computed(() => {
  const items = [];
  allLoadedVehiclesList.value.forEach(v => {
    const raw = getVehicleRaw(v);
    const inv = getInventoryForImei(v.imei);
    const st = getVehicleStateClass(v);
    const time = getVehicleGpsTime(v);
    if (st === 'offline') {
      items.push({ id: 'off-' + v.key, type: 'offline', tag: 'Offline', badgeClass: 'offline', reason: `Device offline (${getVehicleStatLabel(v)})`, time, vehicle: v });
    }
    if (raw.gpsSignal !== undefined && raw.gpsSignal !== null && Number(raw.gpsSignal) <= 1) {
      items.push({ id: 'sig-' + v.key, type: 'signal', tag: 'Low Signal', badgeClass: 'idling', reason: 'Weak cellular / GPS signal reported', time, vehicle: v });
    }
    if (inv.expiration) {
      const expMs = Date.parse(inv.expiration.replace(' ', 'T'));
      if (!Number.isNaN(expMs) && expMs < Date.now() + 30 * 86400 * 1000) {
        const expired = expMs < Date.now();
        items.push({ id: 'exp-' + v.key, type: 'expired', tag: expired ? 'Expired' : 'Expiring Soon', badgeClass: 'parking', reason: `Subscription expiration: ${inv.expiration.slice(0, 10)}`, time, vehicle: v });
      }
    }
  });
  return items;
});

const filteredAlertItems = computed(() =>
  alertFilterType.value === 'all'
    ? derivedAlertItems.value
    : derivedAlertItems.value.filter(a => a.type === alertFilterType.value)
);

// Session Track Recording & Polyline Drawing
const trackTargetKey = ref('');
const trackTargetVehicle = computed(() =>
  allLoadedVehiclesList.value.find(v => v.key === trackTargetKey.value) || null
);

function recordSessionTrackPoint(keyOrImei, lat, lng, gpsTime) {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
  const k = String(keyOrImei);
  const arr = sessionTrackHistory.get(k) || [];
  const last = arr[arr.length - 1];
  if (!last || last.lat.toFixed(5) !== lat.toFixed(5) || last.lng.toFixed(5) !== lng.toFixed(5)) {
    arr.push({ lat, lng, time: gpsTime || new Date().toISOString() });
    if (arr.length > 200) arr.shift();
    sessionTrackHistory.set(k, arr);
  }
}

const currentSessionTrackPoints = computed(() => {
  vehicleListVersion.value;
  const v = trackTargetVehicle.value;
  if (!v) return [];
  return sessionTrackHistory.get(v.key) || sessionTrackHistory.get(v.imei) || [];
});

function openTrackForVehicle(vehicle) {
  activeLeftRail.value = 'Tracks';
  trackTargetKey.value = vehicle.key;
  renderSessionTrackOnMap(true);
}

function renderSessionTrackOnMap(zoomTo = false) {
  clearSessionTrackLayer();
  const v = trackTargetVehicle.value;
  if (!v || !mapInstance) return;
  const pts = currentSessionTrackPoints.value;
  if (pts.length >= 2) {
    sessionTrackPolyline = L.polyline(pts.map(p => [p.lat, p.lng]), {
      color: '#3b7aff',
      weight: 4,
      opacity: 0.9,
    }).addTo(mapInstance);
    if (zoomTo) mapInstance.fitBounds(sessionTrackPolyline.getBounds(), { padding: [50, 50], maxZoom: 16 });
  } else if (zoomTo) {
    locateFleetVehicle(v);
  }
}

function clearSessionTrackLayer() {
  if (sessionTrackPolyline && mapInstance) {
    mapInstance.removeLayer(sessionTrackPolyline);
    sessionTrackPolyline = null;
  }
}

// Multi-Track Watchlist
const multiTrackKeys = ref([]);
const multiTrackSearch = ref('');
const multiTrackVehicles = computed(() =>
  allLoadedVehiclesList.value.filter(v => multiTrackKeys.value.includes(v.key))
);
const multiTrackCandidateVehicles = computed(() => {
  const q = multiTrackSearch.value.trim().toLowerCase();
  return sidebarVehicles.value.filter(v => !q || v.name.toLowerCase().includes(q) || v.imei.toLowerCase().includes(q));
});
function fitMultiTrackVehicles() {
  if (!mapInstance || multiTrackVehicles.value.length === 0) return;
  const group = L.featureGroup(multiTrackVehicles.value.map(v => v.marker).filter(Boolean));
  mapInstance.fitBounds(group.getBounds(), { padding: [50, 50], maxZoom: 15 });
}

// Top-Nav Subpages: Device, Account, Report, Fleet, Video
const subpageAccountFilter = ref('all');
const devPageQuery = ref('');
const devPageModel = ref('all');

const mergedInventoryRows = computed(() => {
  vehicleListVersion.value;
  const mapByImei = new Map();
  Object.values(allDevicesInventoryMap.value).forEach(d => {
    mapByImei.set(String(d.imei), { ...d });
  });
  allLoadedVehiclesList.value.forEach(v => {
    const raw = getVehicleRaw(v);
    const prev = mapByImei.get(v.imei) || {};
    mapByImei.set(v.imei, {
      imei: v.imei,
      account: v.accountTarget,
      accountName: v.accountName,
      deviceName: prev.deviceName || v.originalName,
      mcType: prev.mcType || raw.mcType || '-',
      vehicleIcon: prev.vehicleIcon || raw.icon || tracksolidDeviceIcons[v.imei] || '-',
      sim: prev.sim || '',
      activationTime: prev.activationTime || '',
      expiration: prev.expiration || '',
    });
  });
  return [...mapByImei.values()];
});

const availableDeviceModels = computed(() =>
  [...new Set(mergedInventoryRows.value.map(r => r.mcType).filter(m => m && m !== '-'))].sort()
);

const filteredInventoryRows = computed(() => {
  const q = devPageQuery.value.trim().toLowerCase();
  const iq = devPageImeiQuery.value.trim().toLowerCase();
  return mergedInventoryRows.value.filter(r => {
    if (subpageAccountFilter.value !== 'all' && r.account !== subpageAccountFilter.value) return false;
    if (subpageAccountFilter.value === 'all' && !devPageIncludeSub.value && r.account !== 'fox.co') return false;
    if (devPageModel.value !== 'all' && r.mcType !== devPageModel.value) return false;
    if (iq && !String(r.imei || '').toLowerCase().includes(iq)) return false;
    if (!q) return true;
    const dispName = (savedFleetNames[r.imei] || r.deviceName || '').toLowerCase();
    return dispName.includes(q) || String(r.imei).includes(q) || String(r.sim || '').includes(q);
  });
});

function exportInventoryCsv() {
  const header = ['Account', 'Device Name', 'IMEI', 'Model', 'Icon', 'SIM', 'Activated Time', 'Expiration Date'];
  const rows = filteredInventoryRows.value.map(r => [
    getAccountDisplayName(r.account, r.accountName),
    `"${String(savedFleetNames[r.imei] || r.deviceName || '').replace(/"/g, '""')}"`,
    r.imei,
    r.mcType || '',
    tracksolidDeviceIcons[r.imei] || r.vehicleIcon || '',
    r.sim || '',
    r.activationTime || '',
    r.expiration || '',
  ].join(','));
  downloadCsvFile('AWA_FLEET_GUARDS_Device_Inventory', header, rows);
}

const accPageQuery = ref('');
const filteredSubaccountRows = computed(() => {
  const rootRow = { account: 'fox.co', name: 'fox.co', userId: '267789', type: 8, language: 'ar', phone: '', email: '' };
  const apiList = subaccountsApiCache.value || accountOptions.map(o => ({
    account: o.target,
    name: o.name,
    userId: '-',
    type: o.target === 'cam.fox' ? 8 : 9,
    language: 'ar',
  }));
  const all = [rootRow, ...apiList];
  const q = accPageQuery.value.trim().toLowerCase();
  return all.filter(a => {
    if (accTreeFocus.value !== 'fox.co' && a.account !== accTreeFocus.value) return false;
    if (accPageTypeFilter.value !== 'all' && String(a.type) !== accPageTypeFilter.value) return false;
    if (!q) return true;
    return getAccountDisplayName(a.account, a.name).toLowerCase().includes(q) || a.account.toLowerCase().includes(q);
  });
});

function exportSubaccountsCsv() {
  const header = ['Customer Name', 'Account Login ID', 'User ID', 'Type', 'Language', 'Loaded Vehicles'];
  const rows = filteredSubaccountRows.value.map(a => [
    `"${getAccountDisplayName(a.account, a.name).replace(/"/g, '""')}"`,
    a.account,
    a.userId || '',
    a.type === 8 ? 'Distributor' : 'End User',
    a.language || 'en',
    a.account === 'fox.co' ? allLoadedVehiclesList.value.length : getAccountVehicleCount(a.account),
  ].join(','));
  downloadCsvFile('AWA_FLEET_GUARDS_Accounts', header, rows);
}

// Reports
const activeReportTab = ref('status');
const reportQuery = ref('');
const showAddReportBuilder = ref(false);
const newReportName = ref('');
const newReportType = ref('status');
const newReportFilter = ref('');
const activeCustomReportId = ref(null);
const customSavedReports = ref([]);
const exportTaskHistory = ref([]);
try {
  const savedReps = JSON.parse(localStorage.getItem('ts-custom-reports') || '[]');
  if (Array.isArray(savedReps)) customSavedReports.value = savedReps;
} catch {}

function saveCustomReportCard() {
  const name = newReportName.value.trim() || `Custom ${newReportType.value} report`;
  const card = {
    id: 'rep_' + Date.now(),
    name,
    type: newReportType.value,
    filter: newReportFilter.value.trim(),
  };
  customSavedReports.value = [card, ...customSavedReports.value];
  localStorage.setItem('ts-custom-reports', JSON.stringify(customSavedReports.value));
  applyCustomReportCard(card);
  newReportName.value = '';
  newReportFilter.value = '';
  showAddReportBuilder.value = false;
  showToast(`Saved report "${name}"`);
}

function applyCustomReportCard(card) {
  activeReportTab.value = card.type;
  reportQuery.value = card.filter || '';
  activeCustomReportId.value = card.id;
}

function deleteCustomReportCard(id) {
  customSavedReports.value = customSavedReports.value.filter(c => c.id !== id);
  localStorage.setItem('ts-custom-reports', JSON.stringify(customSavedReports.value));
  if (activeCustomReportId.value === id) activeCustomReportId.value = null;
  showToast('Saved report deleted');
}
const reportTabTitle = computed(() => ({
  status: 'Device Status Summary Report',
  accounts: 'Customer Account Fleet Summary',
  expiration: 'Device Activation & Expiration Report',
  mileage: 'Accumulated Mileage Ranking Report',
}[activeReportTab.value] || 'Report'));

const accountSummaryReportRows = computed(() => {
  const q = reportQuery.value.trim().toLowerCase();
  return orderedFilteredAccounts.value
    .map(acc => {
      const list = allLoadedVehiclesList.value.filter(v => v.accountTarget === acc.target);
      const moving = list.filter(v => getVehicleStateClass(v) === 'online').length;
      const online = list.filter(v => isVehicleOnlineGroup(v)).length;
      return {
        target: acc.target,
        name: getAccountDisplayName(acc.target, acc.name),
        total: list.length,
        online,
        moving,
        stationary: online - moving,
        offline: list.length - online,
      };
    })
    .filter(r => !q || r.name.toLowerCase().includes(q));
});

const activeVehicleReportRows = computed(() => {
  const q = reportQuery.value.trim().toLowerCase();
  let rows = allLoadedVehiclesList.value.filter(v =>
    !q || v.name.toLowerCase().includes(q) || v.imei.includes(q) || v.accountName.toLowerCase().includes(q)
  );
  if (activeReportTab.value === 'mileage') {
    rows = [...rows].sort((a, b) => (Number(getVehicleRaw(b).currentMileage) || 0) - (Number(getVehicleRaw(a).currentMileage) || 0));
  }
  return rows;
});

function exportCurrentReportCsv() {
  if (activeReportTab.value === 'accounts') {
    const h = ['Account', 'Total', 'Online', 'Moving', 'Static/Idling', 'Offline'];
    const r = accountSummaryReportRows.value.map(x => [x.name, x.total, x.online, x.moving, x.stationary, x.offline].join(','));
    downloadCsvFile('AWA_FLEET_GUARDS_Account_Summary', h, r);
  } else {
    exportVehiclesSubsetCsv(activeVehicleReportRows.value, activeReportTab.value);
  }
}

// Fleet Dashboard KPIs
const fleetScopedVehicles = computed(() => {
  const all = allLoadedVehiclesList.value;
  return fleetAccountFilter.value === 'all' ? all : all.filter(v => v.accountTarget === fleetAccountFilter.value);
});

const fleetKpis = computed(() => {
  const all = fleetScopedVehicles.value;
  const online = all.filter(v => isVehicleOnlineGroup(v)).length;
  const moving = all.filter(v => getVehicleStateClass(v) === 'online').length;
  return {
    online,
    moving,
    stationary: online - moving,
    offline: all.length - online,
  };
});

const fleetTotalMileageDisplay = computed(() => {
  let km = 0;
  fleetScopedVehicles.value.forEach(v => {
    const n = Number(getVehicleRaw(v).currentMileage);
    if (Number.isFinite(n) && n > 0) km += (n >= 100000 ? n / 1000 : n);
  });
  return sceneSettings.value.distanceUnit === 'mi'
    ? `${(km * 0.621371).toFixed(1)} mi`
    : `${km.toFixed(1)} km`;
});

const modelBreakdownList = computed(() => {
  const counts = {};
  mergedInventoryRows.value.forEach(r => {
    const m = r.mcType && r.mcType !== '-' ? r.mcType : 'Unspecified';
    counts[m] = (counts[m] || 0) + 1;
  });
  return Object.entries(counts).map(([model, count]) => ({ model, count })).sort((a, b) => b.count - a.count);
});

const iconBreakdownList = computed(() => {
  const counts = {};
  Object.values(tracksolidDeviceIcons).forEach(ic => { counts[ic] = (counts[ic] || 0) + 1; });
  return Object.entries(counts).map(([category, count]) => ({ category, count })).sort((a, b) => b.count - a.count);
});

const videoCapableInventoryRows = computed(() =>
  mergedInventoryRows.value.filter(r => /jc400|jc261|jc181|cam|dvr/i.test(String(r.mcType || '')))
);

// Map Controls & Geocoded / Governorate Quick Jump
const egyptCityCoords = {
  'القاهرة': [30.0444, 31.2357], cairo: [30.0444, 31.2357],
  'الجيزة': [30.0131, 31.2089], giza: [30.0131, 31.2089],
  'الإسكندرية': [31.2001, 29.9187], alexandria: [31.2001, 29.9187],
  'طنطا': [30.7865, 31.0004], tanta: [30.7865, 31.0004],
  'المنصورة': [31.0409, 31.3785], mansoura: [31.0409, 31.3785],
  'سوهاج': [26.5591, 31.6957], sohag: [26.5591, 31.6957],
  'أسيوط': [27.1783, 31.1859], asyut: [27.1783, 31.1859],
  'السويس': [29.9668, 32.5498], suez: [29.9668, 32.5498],
  'بورسعيد': [31.2653, 32.3019],
  'أسوان': [24.0889, 32.8998], aswan: [24.0889, 32.8998],
};

function setBaseMapLayer(mode) {
  if (!mapInstance || !tsMapLayers) return;
  activeBaseMap.value = mode;
  mapStyleDropdownOpen.value = false;
  if (mode === 'satellite') {
    if (mapInstance.hasLayer(tsMapLayers.street)) mapInstance.removeLayer(tsMapLayers.street);
    if (!mapInstance.hasLayer(tsMapLayers.satellite)) mapInstance.addLayer(tsMapLayers.satellite);
  } else {
    if (mapInstance.hasLayer(tsMapLayers.satellite)) mapInstance.removeLayer(tsMapLayers.satellite);
    if (!mapInstance.hasLayer(tsMapLayers.street)) mapInstance.addLayer(tsMapLayers.street);
  }
}

function toggleOverlayLayer(which) {
  if (!mapInstance || !tsMapLayers) return;
  const mapRef = { border: showEgyptBorder, govs: showGovBoundaries, labels: showGovLabels }[which];
  const layer = tsMapLayers[which];
  if (!mapRef || !layer) return;
  mapRef.value = !mapRef.value;
  if (mapRef.value) {
    if (!mapInstance.hasLayer(layer)) mapInstance.addLayer(layer);
  } else {
    if (mapInstance.hasLayer(layer)) mapInstance.removeLayer(layer);
  }
}

function fitVisibleVehiclesOnMap() {
  if (!mapInstance) return;
  if (selectedFleetVehicle.value?.marker) {
    locateFleetVehicle(selectedFleetVehicle.value);
    return;
  }
  const allEligible = [...realVehicleMarkers, ...otherAccountMarkers].filter(marker => {
    const acc = marker.options.vehicleAccount || 'HK-Bus100';
    const accountVisible = selectedAccount.value === 'all' || acc === selectedAccount.value;
    const vid = `${acc}:${marker.options.vehicleImei || marker.options.vehicleKey || ''}`;
    return accountVisible && !fleetHiddenVehicles.value.includes(vid);
  });
  if (allEligible.length === 0) return;
  // Filter out invalid (0,0) / extreme outliers when valid Egypt-region vehicles exist
  const inEgypt = allEligible.filter(m => {
    const ll = m.getLatLng();
    return ll.lat >= 21 && ll.lat <= 33 && ll.lng >= 24 && ll.lng <= 38;
  });
  const targetList = inEgypt.length > 0 ? inEgypt : allEligible.filter(m => {
    const ll = m.getLatLng();
    return Math.abs(ll.lat) > 0.1 || Math.abs(ll.lng) > 0.1;
  });
  if (targetList.length === 0) return;
  const bounds = L.latLngBounds(targetList.map(m => m.getLatLng()));
  if (bounds.isValid()) {
    mapInstance.fitBounds(bounds, { padding: [45, 45], maxZoom: 15 });
  }
}

function handleAddressSearch() {
  const q = mapAddressQuery.value.trim().toLowerCase();
  if (!q || !mapInstance) return;
  const match = allLoadedVehiclesList.value.find(v =>
    v.name.toLowerCase().includes(q) || v.imei.toLowerCase().includes(q)
  );
  if (match) {
    jumpToVehicleFromAnywhere(match);
    return;
  }
  const coords = q.match(/^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/);
  if (coords) {
    mapInstance.setView([Number(coords[1]), Number(coords[2])], 15);
    return;
  }
  for (const [city, ll] of Object.entries(egyptCityCoords)) {
    if (q.includes(city)) {
      mapInstance.setView(ll, 12);
      return;
    }
  }
  showToast('No matching vehicle, coordinate, or city found');
}

// Share & CSV Export Helpers
const sharingVehicle = ref(null);
function openShareModal(vehicle) {
  sharingVehicle.value = vehicle;
}

const shareGoogleMapsUrl = computed(() => {
  const ll = sharingVehicle.value?.marker?.getLatLng?.();
  return ll ? `https://www.google.com/maps?q=${ll.lat.toFixed(6)},${ll.lng.toFixed(6)}` : '';
});

const shareSummaryText = computed(() => {
  const v = sharingVehicle.value;
  if (!v) return '';
  return `${v.name} (${v.imei}) - ${getDrawerStateTitle(v)} - ${getFormattedCoordinates(v)} - ${getVehicleGpsTime(v)}`;
});

function copyText(text) {
  if (!text) return;
  if (navigator.clipboard) {
    navigator.clipboard.writeText(String(text)).then(() => showToast('Copied to clipboard')).catch(() => {});
  }
}

function downloadCsvFile(prefix, header, rows) {
  const filename = `${prefix}_${new Date().toISOString().slice(0, 10)}.csv`;
  const blob = new Blob(['\ufeff' + [header.join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
  exportTaskHistory.value = [
    {
      id: 'exp_' + Date.now(),
      filename,
      rows: rows.length,
      time: new Date().toLocaleTimeString(),
    },
    ...exportTaskHistory.value,
  ].slice(0, 30);
  showToast(`CSV exported (${rows.length} rows)`);
}

function exportVehiclesSubsetCsv(list, label = 'Devices') {
  const header = ['Account', 'Device Name', 'IMEI', 'Status', 'Speed (km/h)', 'GPS Time', 'Latitude', 'Longitude'];
  const rows = list.map(v => {
    const ll = v.marker?.getLatLng?.() || { lat: '', lng: '' };
    return [
      `"${String(v.accountName || '').replace(/"/g, '""')}"`,
      `"${String(v.name || '').replace(/"/g, '""')}"`,
      v.imei,
      getDrawerStateTitle(v),
      getVehicleSpeedNum(v),
      getVehicleGpsTime(v),
      ll.lat,
      ll.lng,
    ].join(',');
  });
  downloadCsvFile(`AWA_FLEET_GUARDS_${label.replace(/\s+/g, '_')}`, header, rows);
}

function exportCustomerVehiclesCsv() {
  exportVehiclesSubsetCsv(displayedVehicles.value, 'Devices');
}

</script>

<style scoped>
.overview-dashboard {
  display: flex;
  flex-direction: column;
}

.dashboard-row {
  display: flex;
  gap: 15px;
  width: 100%;
}

.col-70 {
  flex: 7;
}

.col-30 {
  flex: 3;
}

.col-100 {
  flex: 10;
}

.dashboard-card {
  background: #ffffff;
  border-radius: 2px;
  padding: 14px 18px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  display: flex;
  flex-direction: column;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.card-title {
  font-size: 14px;
  font-weight: 500;
  color: #333333;
}

.map-header {
  margin-bottom: 8px;
}

.map-title-wrap {
  display: flex;
  align-items: center;
  gap: 12px;
}

.demo-tag {
  font-size: 11px;
  background: #fff7eb;
  color: #d46b08;
  border: 1px solid #ffd591;
  padding: 1px 7px;
  border-radius: 3px;
  font-weight: 600;
  letter-spacing: 0.5px;
}

.map-quick-stats {
  display: flex;
  align-items: center;
  gap: 14px;
  font-size: 12px;
  color: #606266;
}

.stat-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  display: inline-block;
}

.dot-online { background-color: #52c41a; }
.dot-idle { background-color: #faad14; }
.dot-parked { background-color: #909399; }

/* SIMULATION CONTROL TOOLBAR */
.sim-control-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  background: #fdf6ec;
  border: 1px solid #faecd8;
  border-radius: 4px;
  padding: 8px 14px;
  margin-bottom: 12px;
}

.sim-control-group {
  display: flex;
  align-items: center;
  gap: 10px;
}

.sim-btn {
  background: #ffffff;
  border: 1px solid #dcdfe6;
  color: #606266;
  font-size: 12px;
  font-weight: 600;
  padding: 5px 12px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}

.sim-btn:hover {
  background: #f5f7fa;
  border-color: #c0c4cc;
}

.sim-btn-primary {
  background: #ff6600;
  border-color: #ff6600;
  color: #ffffff;
}

.sim-btn-primary:hover {
  background: #e65c00;
  border-color: #e65c00;
}

.sim-speed-selector {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-left: 6px;
}

.sim-label {
  font-size: 11px;
  color: #909399;
  font-weight: bold;
}

.sim-speed-btn {
  background: #ffffff;
  border: 1px solid #dcdfe6;
  font-size: 11px;
  padding: 3px 8px;
  border-radius: 3px;
  cursor: pointer;
}

.sim-speed-btn.is-active {
  background: #ff6600;
  color: #ffffff;
  border-color: #ff6600;
  font-weight: bold;
}

.sim-telemetry-readout {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 12px;
}

.telem-chip {
  background: #ffffff;
  border: 1px solid #e4e7ed;
  padding: 3px 8px;
  border-radius: 3px;
  color: #444;
}

.telem-chip.highlight {
  border-color: #ff6600;
  color: #ff6600;
  font-weight: bold;
}

.telem-chip.road-name {
  color: #1890ff;
  font-weight: 500;
}

.sim-active-marker {
  box-shadow: 0 0 10px rgba(255, 102, 0, 0.8);
  border: 2px solid #ffffff;
}

/* PILL BUTTONS FOR BILL (ORIGINAL PROTRACK STYLE) */
.pill-tabs {
  display: flex;
  border: 1px solid #dcdfe6;
  border-radius: 3px;
  overflow: hidden;
}

.pill-tab-btn {
  background: #ffffff;
  border: none;
  border-right: 1px solid #dcdfe6;
  padding: 4px 14px;
  font-size: 12px;
  color: #606266;
  cursor: pointer;
  transition: all 0.2s;
}

.pill-tab-btn:last-child {
  border-right: none;
}

.pill-tab-btn.is-active {
  background: #ffffff;
  color: #ff9934;
  outline: 1px solid #ff9934;
  font-weight: 500;
}

/* LEGENDS */
.card-legend-center {
  display: flex;
  justify-content: center;
  gap: 18px;
  font-size: 12px;
  color: #666;
  margin-bottom: 8px;
}

.card-legend-right {
  display: flex;
  justify-content: flex-end;
  gap: 14px;
  font-size: 12px;
  color: #666;
  margin-bottom: 8px;
}

.legend-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.legend-color-box {
  width: 10px;
  height: 10px;
  display: inline-block;
  border-radius: 1px;
}

.legend-line-dot {
  width: 14px;
  height: 2px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.legend-line-dot::after {
  content: "";
  width: 6px;
  height: 6px;
  border-radius: 50%;
  border: 2px solid currentColor;
  background: #fff;
}

.bg-blue { background-color: #1890ff; }
.bg-red { background-color: #f5222d; }
.bg-green { background-color: #00ba8b; }

.color-blue { color: #1890ff; }
.color-red { color: #f5222d; }

.chart-container {
  height: 175px;
  width: 100%;
  position: relative;
}

.flex-center {
  display: flex;
  align-items: center;
  justify-content: center;
}

/* MAP VIEWPORT & LEAFLET ENGINE */
.map-viewport {
  height: 350px;
  width: 100%;
  position: relative;
  border-radius: 2px;
  overflow: hidden;
  background: #f8f9fa;
  border: 1px solid #e2e8f0;
}

.map-expand-btn {
  border: 1px solid #cbd5e1;
  background: #fff;
  color: #334155;
  border-radius: 4px;
  padding: 6px 11px;
  font-size: 12px;
  cursor: pointer;
  white-space: nowrap;
}
.map-expand-btn:hover {
  background: #f1f5f9;
}
.dashboard-card.map-expanded {
  position: fixed;
  inset: 12px;
  z-index: 9999;
  width: auto;
  height: auto;
  min-height: 0;
  overflow: hidden;
  box-sizing: border-box;
  background: #fff;
  box-shadow: 0 8px 40px rgba(0, 0, 0, 0.3);
}
.dashboard-card.map-expanded .map-viewport {
  flex: 1;
  min-height: 0;
  height: auto;
}
@media (max-width: 700px) {
  .dashboard-card.map-expanded {
    inset: 5px;
    padding: 10px;
  }
  .dashboard-card.map-expanded .map-header {
    flex-wrap: wrap;
    gap: 8px;
  }
  .dashboard-card.map-expanded .map-title-wrap {
    flex-wrap: wrap;
  }
  .dashboard-card.map-expanded .sim-control-toolbar {
    max-height: 30vh;
    overflow-y: auto;
  }
}
.leaflet-map-container {
  width: 100%;
  height: 100%;
  z-index: 1;
}

:deep(.leaflet-tile) {
  will-change: transform, opacity;
}

:deep(.leaflet-tile-container) {
  will-change: transform;
}

.map-zoom-controls {
  position: absolute;
  top: 14px;
  left: 14px;
  display: flex;
  flex-direction: column;
  background: #ffffff;
  border: 1px solid #cbd5e1;
  border-radius: 2px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.15);
  z-index: 1000;
  overflow: hidden;
}

.zoom-btn {
  width: 26px;
  height: 26px;
  background: #fff;
  border: none;
  font-size: 15px;
  line-height: 26px;
  cursor: pointer;
  color: #334155;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s;
}

.zoom-btn:first-child {
  border-bottom: 1px solid #e2e8f0;
}

.zoom-btn:hover {
  background: #fff7eb;
  color: #ff9934;
}

/* ORIGINAL BLUE RADAR PULSE BEACON */
:deep(.beacon-icon-wrap) {
  background: transparent !important;
  border: none !important;
}

:deep(.original-radar-beacon) {
  position: relative;
  width: 34px;
  height: 34px;
  display: flex;
  align-items: center;
  justify-content: center;
}

:deep(.original-radar-beacon .beacon-core) {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #1890ff;
  border: 2px solid #ffffff;
  box-shadow: 0 0 8px rgba(24, 144, 255, 0.8);
  z-index: 3;
  position: relative;
}

:deep(.original-radar-beacon .beacon-ripple) {
  position: absolute;
  border-radius: 50%;
  border: 1.5px solid rgba(24, 144, 255, 0.6);
  background: rgba(24, 144, 255, 0.15);
  animation: beaconPulse 2.4s infinite ease-out;
  z-index: 1;
}

:deep(.original-radar-beacon .beacon-ripple.ring-1) {
  width: 24px;
  height: 24px;
}

:deep(.original-radar-beacon .beacon-ripple.ring-2) {
  width: 34px;
  height: 34px;
  animation-delay: 0.8s;
}

@keyframes beaconPulse {
  0% {
    transform: scale(0.4);
    opacity: 0.9;
  }
  100% {
    transform: scale(1.6);
    opacity: 0;
  }
}

/* FLEET VEHICLE PIN ICONS */
:deep(.vehicle-icon-wrap) {
  background: transparent !important;
  border: none !important;
}

:deep(.fleet-vehicle-pin) {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid #ffffff;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.35);
  font-size: 11px;
  font-weight: bold;
  color: #fff;
  cursor: pointer;
  transition: transform 0.15s;
}

:deep(.fleet-vehicle-pin:hover) {
  transform: scale(1.15);
}

:deep(.pin-moving) {
  background: #52c41a;
}

:deep(.pin-idle) {
  background: #faad14;
}

:deep(.pin-parked) {
  background: #8c8c8c;
}

:deep(.pin-direction) {
  line-height: 1;
  display: inline-block;
}

:deep(.pin-dot) {
  width: 6px;
  height: 6px;
  background: #fff;
  border-radius: 50%;
}

/* LEAFLET POPUP CARD STYLING */
:deep(.leaflet-popup-content-wrapper) {
  padding: 0;
  border-radius: 4px;
  overflow: hidden;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.18);
  border: 1px solid #dcdfe6;
}

:deep(.leaflet-popup-content) {
  margin: 0;
  line-height: 1.4;
}

:deep(.map-popup-card) {
  width: 240px;
  font-family: inherit;
}

:deep(.map-popup-card .popup-head) {
  background: #001529;
  color: #ffffff;
  padding: 8px 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

:deep(.map-popup-card .popup-title) {
  font-weight: 600;
  font-size: 13px;
  color: #fff;
}

:deep(.map-popup-card .popup-badge) {
  font-size: 11px;
  padding: 1px 6px;
  border-radius: 2px;
  font-weight: 500;
}

:deep(.badge-active) {
  background: #52c41a;
  color: #fff;
}

:deep(.badge-static) {
  background: #faad14;
  color: #fff;
}

:deep(.badge-stopped) {
  background: #8c8c8c;
  color: #fff;
}

:deep(.map-popup-card .popup-body) {
  padding: 10px 12px;
  background: #ffffff;
  font-size: 12px;
  color: #334155;
}

:deep(.map-popup-card .popup-row) {
  margin-bottom: 4px;
}

:deep(.map-popup-card .popup-row:last-child) {
  margin-bottom: 0;
}

:deep(.popup-tag) {
  margin-top: 8px;
  padding-top: 6px;
  border-top: 1px dashed #e2e8f0;
  font-size: 10px;
  font-weight: 600;
  color: #ff9934;
  letter-spacing: 0.5px;
}

.text-green { color: #52c41a; }
.text-gray { color: #8c8c8c; }
.font-bold { font-weight: bold; }

.account-tree {
  position: relative;
  display: inline-flex;
  align-items: center;
  z-index: 1000;
}

.account-tree-toolbar {
  display: inline-flex;
  align-items: center;
  gap: 3px;
}

.account-tree-main {
  min-width: 115px;
  text-align: right;
}

.account-tree-arrow {
  min-width: 30px;
  padding-left: 8px;
  padding-right: 8px;
  font-size: 15px;
}

.account-tree-list {
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  min-width: 190px;
  max-height: 320px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  padding: 5px;
  background: #ffffff;
  border: 1px solid #dcdfe6;
  border-radius: 6px;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.14);
  z-index: 2000;
}

.account-tree-item {
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  padding: 8px 10px;
  border: 0;
  border-radius: 4px;
  background: #ffffff;
  color: #606266;
  text-align: right;
  font-size: 12px;
  cursor: pointer;
}

.account-tree-item:hover,
.account-tree-item-active {
  background: #f0f6ff;
  color: #2673b8;
}

.account-tree-dot {
  width: 7px;
  height: 7px;
  flex: 0 0 7px;
  border-radius: 50%;
  background: #4385c5;
}

@media (max-width: 700px) {
  .account-tree-list {
    right: auto;
    left: 0;
  }
}
/* Fleet management layout */
.fleet-layout {
  --fleet-primary: #2f6bff;
  --fleet-bg: #f5f6f8;
  --fleet-border: #dce0e8;
  display: flex;
  flex-direction: row;
  gap: 0;
  width: 100%;
  min-height: 620px;
  height: calc(100vh - 110px);
  background: var(--fleet-bg);
  overflow: hidden;
  box-sizing: border-box;
}

.fleet-sidebar {
  display: flex;
  flex-direction: column;
  background: #fff;
  border: 0;
  border-right: 1px solid var(--fleet-border);
  border-radius: 0;
  overflow: hidden;
  min-height: 0;
  box-sizing: border-box;
}

.fleet-brand {
  padding: 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #2f6bff;
  color: white;
}

.fleet-brand span {
  font-size: 11px;
  color: #e8f0ff;
}

.fleet-section {
  padding: 13px;
  border-bottom: 1px solid #edf0f4;
}

.fleet-section-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  color: #1f2a44;
  font-size: 15px;
}

.fleet-section-heading span {
  color: #8a93a6;
  font-size: 12px;
}

.fleet-search {
  width: 100%;
  box-sizing: border-box;
  border: 1px solid #dce0e8;
  border-radius: 6px;
  padding: 11px 10px;
  margin-bottom: 8px;
  outline: none;
  font-size: 13px;
  font-family: Roboto, "Segoe UI", Tahoma, Arial, sans-serif;
}

.fleet-search:focus {
  border-color: #2f6bff;
}

.fleet-account {
  width: 100%;
  border: 0;
  background: transparent;
  text-align: left;
  padding: 10px;
  border-radius: 5px;
  cursor: pointer;
  color: #44536a;
  font-size: 13px;
}

.fleet-account:hover,
.fleet-account.active {
  background: #e8f0ff;
  color: #2f6bff;
}

.fleet-account-dot {
  display: inline-block;
  width: 7px;
  height: 7px;
  margin-right: 8px;
  border-radius: 50%;
  background: #7296c7;
}

.fleet-vehicles-section {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.fleet-vehicle-list {
  overflow-y: auto;
  min-height: 0;
}

.fleet-vehicle {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 12px 5px;
  border-bottom: 1px solid #edf0f4;
  cursor: pointer;
}

.fleet-vehicle-icon {
  width: 40px;
  height: 40px;
  display: grid;
  place-items: center;
  background: #edf4ff;
  border-radius: 50%;
  flex-shrink: 0;
}

.fleet-vehicle-info {
  display: flex;
  flex: 1;
  min-width: 0;
  flex-direction: column;
  gap: 4px;
}

.fleet-vehicle-info strong {
  font-size: 13px;
  color: #1f2a44;
  overflow-wrap: anywhere;
}

.fleet-vehicle-info small {
  color: #8a93a6;
  font-size: 11px;
  overflow-wrap: anywhere;
}

.fleet-vehicle-name-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 5px;
  min-width: 0;
}

.fleet-vehicle-name-row strong {
  min-width: 0;
  flex: 1;
}

.fleet-vehicle-actions {
  display: flex;
  flex-direction: row;
  align-items: center;
  flex-shrink: 0;
  gap: 3px;
}

.fleet-vehicle-actions button {
  width: 25px;
  height: 25px;
  padding: 0;
  display: grid;
  place-items: center;
}

.fleet-vehicle-actions .fleet-favorite-btn {
  color: #8792a3;
  font-size: 19px;
  border: none;
  background: transparent;
}

.fleet-vehicle-actions .fleet-favorite-btn.active {
  color: #e53945;
}


.fleet-empty {
  text-align: center;
  color: #8994a4;
  font-size: 12px;
  padding: 18px 5px;
}

.fleet-current-account {
  color: #77849a;
  font-size: 12px;
}

.fleet-account-sidebar {
  flex: 0 0 260px;
  width: 260px;
  min-width: 260px;
}

.fleet-vehicle-sidebar {
  flex: 0 0 340px;
  width: 340px;
  min-width: 340px;
}

.fleet-layout > .dashboard-card {
  flex: 1 1 0;
  width: auto;
  min-width: 320px;
  min-height: 0;
  padding: 12px;
  margin: 0;
  border-radius: 0;
  box-sizing: border-box;
}

.fleet-layout .map-viewport {
  flex: 1;
  min-height: 0;
  height: auto;
}

.fleet-layout .map-header {
  flex-shrink: 0;
}

.fleet-layout .map-title-wrap {
  flex-wrap: wrap;
}

.fleet-details-panel {
  flex: 0 0 340px;
  width: 340px;
  min-width: 340px;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  min-height: 0;
  background: #f5f6f8;
  border-left: 1px solid #dce0e8;
  box-sizing: border-box;
}

.fleet-details-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding: 18px;
  background: #fff;
  border-bottom: 1px solid #dce0e8;
  color: #1f2a44;
}

.fleet-details-header button {
  border: 0;
  background: transparent;
  color: #8a93a6;
  font-size: 18px;
  cursor: pointer;
}

.fleet-details-content {
  padding: 16px;
}

.fleet-detail-item {
  display: flex;
  flex-direction: column;
  gap: 7px;
  padding: 16px;
  margin-bottom: 12px;
  background: #fff;
  border: 1px solid #dce0e8;
  border-radius: 10px;
}

.fleet-detail-item small {
  color: #8a93a6;
  font-size: 12px;
}

.fleet-detail-item strong {
  color: #1f2a44;
  font-size: 15px;
  overflow-wrap: anywhere;
}

.fleet-layout.map-expanded {
  position: fixed;
  inset: 10px;
  z-index: 9999;
  height: auto;
  width: auto;
  background: white;
}

@media (max-width: 1000px) {
  .fleet-layout {
    height: auto;
    min-height: 0;
    flex-direction: column;
    overflow: visible;
  }

  .fleet-sidebar,
  .fleet-account-sidebar,
  .fleet-vehicle-sidebar,
  .fleet-details-panel {
    flex: 0 0 auto;
    width: 100%;
    min-width: 0;
    max-height: 420px;
  }

  .fleet-layout > .dashboard-card {
    flex: 0 0 auto;
    width: 100%;
    min-width: 0;
    min-height: 480px;
  }

  .fleet-details-panel {
    max-height: 600px;
  }
}
.fleet-account-parent {
  display: flex;
  align-items: center;
  gap: 9px;
  font-weight: 700;
  background: #edf4fb;
  border: 1px solid #cbdced;
  color: #163b5c;
}
.fleet-account-parent strong {
  flex: 1;
  text-align: left;
}
.fleet-account-arrow {
  font-size: 18px;
  width: 18px;
  color: #1769aa;
}
.fleet-account-children {
  margin: 5px 0 4px 13px;
  padding-left: 9px;
  border-left: 2px solid #d8e5f0;
}
.fleet-account-child {
  margin-bottom: 4px;
}
.fleet-truck-marker {
  background: transparent;
  border: 0;
}
.fleet-truck-marker-inner {
  width: 42px;
  height: 42px;
  display: flex;
  align-items: center;
  justify-content: center;
  filter: drop-shadow(0 2px 3px rgba(0,0,0,.45));
}

.fleet-account-show-all {
  width: 100%;
  margin-bottom: 8px;
  background: #1769aa;
  color: #fff;
  border: 1px solid #1769aa;
  font-weight: 700;
  text-align: center;
}
.fleet-account-show-all:hover {
  background: #0b4778;
}
/* TrackSolid-style vehicle details */
.fleet-details-panel { color: #1f2a44; }
.fleet-details-header { align-items: center; gap: 10px; }
.fleet-details-header > div { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
.fleet-details-header strong { font-size: 15px; overflow-wrap: anywhere; }
.fleet-details-header small { color: #8a93a6; font-size: 11px; }
.fleet-details-content { display: flex; flex-direction: column; gap: 12px; padding: 12px; }
.fleet-info-section { background: #fff; border: 1px solid #dce0e8; border-radius: 10px; padding: 13px; }
.fleet-info-section h4 { margin: 0 0 12px; color: #2f6bff; font-size: 13px; }
.fleet-info-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 13px 10px; }
.fleet-info-grid > div, .fleet-info-line { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
.fleet-info-line { margin-top: 12px; }
.fleet-info-section small { color: #8a93a6; font-size: 11px; }
.fleet-info-section strong { color: #1f2a44; font-size: 12px; font-weight: 600; overflow-wrap: anywhere; }
.fleet-details-tabs { display: flex; flex-wrap: wrap; gap: 5px; padding-top: 10px; border-top: 1px solid #dce0e8; }
.fleet-details-tabs span { padding: 7px 9px; border-radius: 6px; color: #68748a; font-size: 11px; }
.fleet-details-tabs span.active { background: #e8f0ff; color: #2f6bff; font-weight: 700; }

/* ============================================================================
   EXACT TRACKSOLID PRO MONITOR INTERFACE REPLICATION
   Colors & tokens extracted directly from TrackSolid Pro production stylesheets:
   --primary-color: #3b7aff | --primary-click-color: #2762e0
   --onlineColor: #4bce2f   | --parkingColor: #f3294c
   --idlingColor: #f6ae00   | --offlineColor: #4a597a | --inactiveColor: #c4c8d4
   ============================================================================ */

.ts-web-main-frame {
  --primary-color: #14213d;
  --primary-click-color: #174e7a;
  --onlineColor: #4bce2f;
  --parkingColor: #f3294c;
  --idlingColor: #f6ae00;
  --offlineColor: #4a597a;
  --inactiveColor: #c4c8d4;
  width: 100vw;
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #eff2f7;
  color: #4a597a;
  font-family: "Helvetica Neue", Helvetica, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", Arial, sans-serif;
  box-sizing: border-box;
}

/* 1. TOP HEADER BAR (60px, AWA FLEET GUARDS #14213d) */
.ts-navbar-header {
  position: relative;
  display: flex;
  align-items: center;
  height: 60px;
  min-height: 60px;
  background: #14213d;
  z-index: 1200;
  user-select: none;
}

.ts-logo-box {
  display: inline-flex;
  align-items: center;
  position: relative;
  height: 60px;
  padding: 8px 6px;
  box-sizing: border-box;
  margin: 0 51px;
  cursor: pointer;
  background: url("data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAA6CAYAAACan4jkAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAABfSURBVChT7dBBBsNQFIbRO+sSsousJJuvKKGE0kHIIJQQEX29R98KMs7Pcb/xjVIXV5Ry8gnfush7IHbEhlgRH8SCmBET4o14IUbEEzEgHogecSdyXRVtBtFUccvgvx+tlqQcz+WtnwAAAABJRU5ErkJggg==") repeat-x top / auto 100%;
}

.ts-left-mouldings {
  width: 51px;
  height: 100%;
  left: -51px;
  top: 0;
  position: absolute;
  pointer-events: none;
}

.ts-right-mouldings {
  width: 51px;
  height: 100%;
  right: -51px;
  top: 0;
  position: absolute;
  pointer-events: none;
}

.ts-logo-pro {
  width: auto;
  height: 40px;
  display: block;
}

.ts-navbar-list {
  display: flex;
  align-items: center;
  list-style: none;
  margin: 0 0 0 8px;
  padding: 0;
  color: #ffffff;
  font-size: 14px;
}

.ts-navbar-list > li {
  height: 60px;
  line-height: 60px;
  padding: 0 18px;
  cursor: pointer;
  transition: background 0.2s;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-weight: 500;
}

.ts-navbar-list > li .iconfont {
  font-size: 20px;
}

.ts-navbar-list > li.active-nav,
.ts-navbar-list > li:hover {
  background: #174e7a;
}

.ts-advanced-search {
  margin-left: 16px;
  background: rgba(255, 255, 255, 0.2);
  border: 0;
  width: 28px;
  height: 28px;
  line-height: 28px;
  color: #ffffff;
  font-size: 16px;
  text-align: center;
  border-radius: 14px;
  cursor: pointer;
  transition: all 0.2s;
  padding: 0;
}

.ts-advanced-search:hover {
  color: #3b7aff;
  background: #ffffff;
}

.ts-navbar-account-info {
  display: flex;
  align-items: center;
  color: #ffffff;
  margin: 0 14px 0 auto;
  gap: 6px;
}

.ts-nav-item {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 36px;
  padding: 0 10px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 13px;
  color: #ffffff;
  transition: background 0.2s;
}

.ts-nav-item:hover {
  background: rgba(255, 255, 255, 0.14);
}

.ts-nav-item .icon-smallbell {
  font-size: 18px;
  opacity: 0.85;
}

.ts-coin-item .icon-coin {
  font-size: 17px;
  color: #ffffff;
}

.ts-coin-num {
  font-weight: 600;
  font-size: 13px;
}

.ts-user-dropdown {
  font-weight: 600;
  font-size: 13px;
}

.ts-user-dropdown .icon-dropdown {
  font-size: 12px;
  opacity: 0.9;
}

/* 2. MAIN WORKSPACE BODY */
.ts-monitor-body.fleet-layout {
  position: relative;
  flex: 1 1 auto;
  width: 100%;
  height: calc(100vh - 60px);
  min-height: 0;
  display: flex;
  flex-direction: row;
  align-items: stretch;
  background: #eff2f7;
  padding: 0;
  gap: 0;
  overflow: hidden;
}

.ts-fullscreen-map .ts-monitor-body.fleet-layout {
  height: 100vh;
}

/* 3. FAR-LEFT VERTICAL NAVIGATION RAIL */
.ts-left-rail {
  flex: 0 0 76px;
  width: 76px;
  background: #ffffff;
  border-right: 1px solid #e6ebf5;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 14px 6px;
  gap: 18px;
  box-sizing: border-box;
  z-index: 1010;
  user-select: none;
}

.ts-rail-item {
  width: 62px;
  min-height: 62px;
  border: 0;
  background: transparent;
  border-radius: 8px;
  padding: 8px 4px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  cursor: pointer;
  color: #4a597a;
  transition: all 0.2s;
}

.ts-rail-item:hover {
  background: #f2f6fc;
  color: #3b7aff;
}

.ts-rail-item.active {
  background: #14213d;
  color: #ffffff;
  box-shadow: 0 4px 10px rgba(20, 33, 61, 0.28);
}

.ts-rail-icon-wrap .iconfont {
  font-size: 24px;
  line-height: 1;
}

.ts-rail-label {
  font-size: 12px;
  font-weight: 600;
  line-height: 1.15;
  white-space: nowrap;
  max-width: 60px;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 4. DUAL LEFT PANELS CARD (Account List + Device List) */
.ts-left-panels-card {
  display: flex;
  flex-direction: row;
  height: calc(100% - 16px);
  margin: 8px 0 8px 8px;
  background: #ffffff;
  border-radius: 6px;
  box-shadow: 0 2px 10px rgba(24, 39, 75, 0.06);
  overflow: hidden;
  flex-shrink: 0;
  position: relative;
  z-index: 1005;
}

.ts-account-col.fleet-sidebar {
  position: relative;
  flex: 0 0 245px;
  width: 245px;
  min-width: 245px;
  border-right: 1px solid #eef1f7;
  background: #ffffff;
  display: flex;
  flex-direction: column;
  height: 100%;
}

.ts-device-col.fleet-sidebar {
  position: relative;
  flex: 0 0 335px;
  width: 335px;
  min-width: 335px;
  border-right: 0;
  background: #ffffff;
  display: flex;
  flex-direction: column;
  height: 100%;
}

.ts-col-header {
  height: 44px;
  min-height: 44px;
  padding: 0 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.ts-col-title {
  font-size: 14px;
  font-weight: 700;
  color: #4a597a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Search Inputs & Export Button */
.ts-account-search-row {
  display: flex;
  align-items: center;
  padding: 0 14px 10px;
  gap: 0;
}

.ts-device-search-row {
  padding: 0 14px 10px;
}

.ts-input-wrap {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
}

.ts-input-wrap input {
  width: 100%;
  height: 34px;
  padding: 0 30px 0 10px;
  border: 1px solid #dce2f0;
  border-radius: 4px;
  font-size: 12px;
  color: #262626;
  background: #ffffff;
  outline: none;
  box-sizing: border-box;
  transition: border-color 0.2s;
}

.ts-customer-input input {
  border-top-right-radius: 0;
  border-bottom-right-radius: 0;
  border-right: 0;
}

.ts-input-wrap input::placeholder {
  color: #9ba1b6;
}

.ts-input-wrap input:focus {
  border-color: #3b7aff;
}

.ts-input-suffix {
  position: absolute;
  right: 9px;
  font-size: 14px;
  color: #6c7a96;
  pointer-events: none;
}

.ts-export-btn {
  flex: 0 0 40px;
  width: 40px;
  height: 34px;
  border: 0;
  border-radius: 0 4px 4px 0;
  background: #14213d;
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.2s;
}

.ts-export-btn:hover {
  background: #174e7a;
}

.ts-export-btn .iconfont {
  font-size: 16px;
}

/* Account Tree */
.ts-account-tree-scroll {
  flex: 1;
  overflow-y: auto;
  padding: 2px 8px 14px;
}

.ts-tree-row {
  display: flex;
  align-items: center;
  height: 32px;
  padding: 0 8px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  color: #4a597a;
  user-select: none;
  transition: background 0.15s;
}

.ts-tree-row:hover {
  background: #f6f8fc;
}

.ts-tree-row.active {
  background: #eaf1ff;
  color: #262626;
  font-weight: 600;
}

.ts-tree-caret {
  width: 14px;
  font-size: 11px;
  color: #4a597a;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-right: 3px;
  transition: transform 0.18s;
}

.ts-tree-caret.collapsed {
  transform: rotate(-90deg);
}

.ts-tree-children {
  padding-left: 18px;
}

.ts-acc-icon {
  font-size: 15px;
  margin-right: 6px;
  flex-shrink: 0;
}

.ts-acc-icon.gold {
  color: #f6ae00;
}

.ts-acc-icon.blue {
  color: #0ea5e9;
}

.ts-tree-label {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Collapse Chevrons (Middle + Outer) */
.ts-mid-collapse-btn,
.ts-mid-expand-btn {
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 12px;
  height: 46px;
  border: 0;
  background: #dce3f0;
  color: #4a597a;
  font-size: 8px;
  border-radius: 6px 0 0 6px;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 15;
  transition: background 0.2s;
}

.ts-mid-expand-btn {
  position: relative;
  right: auto;
  top: auto;
  transform: none;
  align-self: center;
  border-radius: 0 6px 6px 0;
}

.ts-mid-collapse-btn:hover,
.ts-mid-expand-btn:hover,
.ts-outer-collapse-btn:hover {
  background: #c7d3ea;
  color: #3b7aff;
}

.ts-outer-collapse-btn {
  align-self: center;
  width: 12px;
  height: 46px;
  border: 0;
  background: #dce3f0;
  color: #4a597a;
  font-size: 8px;
  border-radius: 0 6px 6px 0;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 1006;
  flex-shrink: 0;
  transition: background 0.2s;
}

.ts-outer-collapse-btn.collapsed {
  margin-left: 8px;
}

/* Add Group Button */
.ts-add-group-row {
  padding: 0 14px 10px;
}

.ts-add-group-btn {
  height: 28px;
  padding: 0 10px;
  border: 1px solid #3b7aff;
  border-radius: 4px;
  background: #ffffff;
  color: #3b7aff;
  font-size: 12px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  cursor: pointer;
  transition: all 0.2s;
}

.ts-add-group-btn:hover {
  background: #f0f5ff;
}

.ts-add-group-btn .iconfont {
  font-size: 14px;
}

/* Status Filter & Tools Strip */
.ts-status-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 2px 14px 10px;
  gap: 6px;
}

.ts-status-tabs {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: nowrap;
}

.ts-stat-pill {
  border: 0;
  background: transparent;
  padding: 3px 6px;
  border-radius: 4px;
  font-size: 12px;
  color: #4a597a;
  display: inline-flex;
  align-items: center;
  gap: 3px;
  cursor: pointer;
  transition: background 0.15s;
}

.ts-stat-pill:hover,
.ts-stat-pill.active {
  background: #e9eef7;
}

.ts-stat-all-txt {
  font-weight: 700;
  color: #303c54;
}

.ts-stat-pill.stat-online .iconfont {
  color: #4bce2f;
  font-size: 13px;
}

.ts-stat-pill.stat-fav .iconfont {
  color: #ff607b;
  font-size: 13px;
}

.ts-stat-pill.stat-offline .iconfont {
  color: #4a597a;
  font-size: 13px;
}

.ts-list-tools {
  display: flex;
  align-items: center;
  gap: 4px;
}

.ts-tool-icon {
  width: 24px;
  height: 24px;
  border: 0;
  background: transparent;
  color: #4a597a;
  border-radius: 4px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.15s;
}

.ts-tool-icon:hover,
.ts-tool-icon.active {
  color: #3b7aff;
  background: #f0f5ff;
}

.ts-tool-icon .iconfont {
  font-size: 15px;
}

/* Group Accordion & Scrollable Device Cards */
.ts-group-container {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  margin: 0 10px 8px;
  border-radius: 6px;
  overflow: hidden;
  background: #ffffff;
}

.ts-group-header {
  height: 36px;
  min-height: 36px;
  padding: 0 10px;
  background: #f0f3f9;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  user-select: none;
  font-size: 12px;
  color: #4a597a;
  font-weight: 500;
}

.ts-group-left {
  display: flex;
  align-items: center;
  gap: 6px;
}

.ts-group-chevron {
  font-size: 12px;
  transition: transform 0.18s;
}

.ts-group-chevron.collapsed {
  transform: rotate(-90deg);
}

.ts-group-right {
  display: flex;
  align-items: center;
  gap: 2px;
}

.ts-devices-scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  padding-top: 2px;
}

.ts-devices-scroll::-webkit-scrollbar,
.ts-account-tree-scroll::-webkit-scrollbar,
.ts-drawer-body::-webkit-scrollbar {
  width: 5px;
}

.ts-devices-scroll::-webkit-scrollbar-thumb,
.ts-account-tree-scroll::-webkit-scrollbar-thumb,
.ts-drawer-body::-webkit-scrollbar-thumb {
  background: #d5dce9;
  border-radius: 4px;
}

/* EXACT DEVICE CARD ([data-v-38dbc3b4] from TrackSolid Pro) */
.ts-devices-item {
  border-bottom: 1px solid #f2f4f9;
}

.ts-device-cont {
  display: flex;
  cursor: pointer;
  justify-content: space-between;
  align-items: flex-start;
  width: 100%;
  box-sizing: border-box;
  padding: 0 4px 10px 2px;
  border-radius: 4px;
  transition: background 0.15s;
}

.ts-device-cont.active,
.ts-device-cont:hover {
  background: #f6f8fc;
}

.ts-device-cont.active .ts-device-name {
  color: var(--primary-color, #3b7aff);
}

.ts-device-lefticon {
  position: relative;
  flex: 0 0 40px;
  display: flex;
  justify-content: center;
  align-items: center;
  margin: 14px 10px 0 8px;
  width: 40px;
  height: 40px;
  line-height: 1;
  border-radius: 50%;
  background: var(--onlineColor, #4bce2f);
}

.ts-device-cont.online .ts-device-lefticon {
  background: var(--onlineColor, #4bce2f);
}
.ts-device-cont.parking .ts-device-lefticon {
  background: var(--parkingColor, #f3294c);
}
.ts-device-cont.idling .ts-device-lefticon {
  background: var(--idlingColor, #f6ae00);
}
.ts-device-cont.offline .ts-device-lefticon {
  background: var(--offlineColor, #4a597a);
}
.ts-device-cont.notactive .ts-device-lefticon {
  background: var(--inactiveColor, #c4c8d4);
}

.ts-device-lefticon .iconfont {
  font-size: 24px;
  color: #ffffff;
}

.ts-device-center {
  display: flex;
  flex-direction: column;
  justify-content: center;
  flex: 1;
  min-width: 0;
  padding-top: 14px;
  overflow: hidden;
}

.ts-device-top {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  margin-bottom: 6px;
}

.ts-device-name {
  padding-right: 8px;
  box-sizing: border-box;
  flex: 1 1 auto;
  min-width: 0;
  font-weight: 700;
  text-align: left;
  font-size: 13.5px;
  line-height: 17px;
  color: #2f3b52;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ts-devices-statetime {
  flex: 0 0 auto;
  line-height: 16px;
  font-size: 12px;
  color: #4a597a;
}

.ts-device-time {
  width: 100%;
  text-align: left;
  color: #9ba1b6;
  font-size: 12px;
  line-height: 14px;
  height: 14px;
  margin-bottom: 6px;
}

.ts-device-foot {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.ts-foot-spacer {
  flex: 1;
}

.ts-device-menu {
  display: flex;
  align-items: center;
  gap: 10px;
}

.ts-card-btn {
  border: 0;
  background: transparent;
  padding: 2px;
  color: #6c7a96;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: color 0.15s;
}

.ts-card-btn .iconfont {
  font-size: 15px;
}

.ts-card-btn:hover {
  color: #3b7aff;
}

.ts-follow-btn .iconfont {
  color: #c4c8d4;
}

.ts-follow-btn.is-follow .iconfont {
  color: #ff607b !important;
}

.ts-eye-btn.is-disabled .iconfont {
  color: #c4c8d4;
}

.ts-device-right {
  width: 24px;
  margin-top: 11px;
  display: flex;
  justify-content: center;
  flex-shrink: 0;
}

.ts-empty-state {
  text-align: center;
  color: #9ba1b6;
  font-size: 12px;
  padding: 28px 10px;
}

/* 5. MAP AREA & FLOATING CONTROLS */
.ts-map-area.dashboard-card {
  flex: 1 1 0;
  min-width: 0;
  min-height: 0;
  height: calc(100% - 16px);
  margin: 8px 8px 8px 6px !important;
  padding: 0 !important;
  border-radius: 6px !important;
  overflow: hidden;
  background: #ffffff;
  box-shadow: 0 2px 10px rgba(24, 39, 75, 0.06);
  position: relative;
}

.ts-fullscreen-map .ts-map-area.dashboard-card,
.ts-map-area.dashboard-card.map-expanded {
  position: fixed;
  inset: 0;
  margin: 0 !important;
  height: 100vh;
  border-radius: 0 !important;
  z-index: 9999;
}

.ts-map-viewport.map-viewport {
  width: 100%;
  height: 100% !important;
  border: 0;
  border-radius: 0;
  position: relative;
}

/* Hide default Leaflet top-right layers widget visually since TrackSolid uses Default dropdown + right rail */
:deep(.leaflet-top.leaflet-right .leaflet-control-layers) {
  display: none;
}

:deep(.leaflet-bottom.leaflet-left) {
  bottom: 6px;
  left: 6px;
}

/* Top-Left Floating Address Search & Map Switcher */
.ts-map-topleft-bar {
  position: absolute;
  top: 12px;
  left: 12px;
  z-index: 1000;
  display: flex;
  align-items: center;
  gap: 8px;
}

.ts-map-address-box {
  width: 230px;
  height: 36px;
  background: #ffffff;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(24, 39, 75, 0.12);
  display: flex;
  align-items: center;
  padding: 0 8px 0 12px;
  box-sizing: border-box;
}

.ts-map-address-box input {
  flex: 1;
  border: 0;
  outline: none;
  font-size: 12px;
  color: #262626;
  background: transparent;
}

.ts-map-address-box input::placeholder {
  color: #9ba1b6;
}

.ts-addr-search-btn {
  border: 0;
  background: transparent;
  color: #3b7aff;
  cursor: pointer;
  padding: 4px;
  display: inline-flex;
  align-items: center;
}

.ts-map-layer-select-wrap {
  position: relative;
}

.ts-map-layer-select {
  height: 36px;
  min-width: 96px;
  padding: 0 12px;
  border: 0;
  border-radius: 4px;
  background: #ffffff;
  box-shadow: 0 2px 8px rgba(24, 39, 75, 0.12);
  color: #4a597a;
  font-size: 12px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  cursor: pointer;
}

.ts-map-layer-dropdown {
  position: absolute;
  top: 42px;
  left: 0;
  width: 215px;
  background: #ffffff;
  border-radius: 6px;
  box-shadow: 0 6px 20px rgba(24, 39, 75, 0.16);
  padding: 8px;
  z-index: 1100;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.ts-layer-group-label {
  font-size: 11px;
  font-weight: 700;
  color: #9ba1b6;
  padding: 4px 8px 2px;
}

.ts-layer-opt {
  border: 0;
  background: transparent;
  text-align: left;
  padding: 7px 8px;
  border-radius: 4px;
  font-size: 12px;
  color: #4a597a;
  cursor: pointer;
}

.ts-layer-opt:hover,
.ts-layer-opt.active {
  background: #eaf1ff;
  color: #3b7aff;
  font-weight: 600;
}

.ts-layer-divider {
  height: 1px;
  background: #eef1f7;
  margin: 4px 0;
}

.ts-layer-check {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 5px 8px;
  font-size: 12px;
  color: #4a597a;
  cursor: pointer;
}

/* Top-Right Vertical Map Control Stack */
.ts-map-right-controls {
  position: absolute;
  top: 18px;
  right: 14px;
  z-index: 650;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  transition: right 0.2s ease;
}

.ts-map-right-controls.shifted-left {
  right: 378px;
}

.ts-map-ctrl-btn {
  width: 34px;
  height: 34px;
  border: 0;
  border-radius: 4px;
  background: #ffffff;
  color: #4a597a;
  box-shadow: 0 2px 6px rgba(24, 39, 75, 0.14);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
  transition: all 0.15s;
}

.ts-map-ctrl-btn .iconfont {
  font-size: 17px;
}

.ts-map-ctrl-btn:hover {
  color: #3b7aff;
}

.ts-map-ctrl-btn.is-checked {
  background: #14213d;
  color: #ffffff;
}

.ts-map-ctrl-btn.is-disabled,
.ts-map-ctrl-btn:disabled {
  opacity: 0.42;
  cursor: not-allowed;
  background: #f5f7fa;
  color: #9ba1b6;
}

.ts-map-zoom-box {
  display: flex;
  flex-direction: column;
  background: #ffffff;
  border-radius: 4px;
  box-shadow: 0 2px 6px rgba(24, 39, 75, 0.14);
  overflow: hidden;
  margin-top: 2px;
}

.ts-zoom-btn {
  width: 34px;
  height: 34px;
  border: 0;
  background: #ffffff;
  color: #4a597a;
  font-size: 20px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ts-zoom-btn:first-child {
  border-bottom: 1px solid #eef1f7;
}

.ts-zoom-btn:hover {
  color: #3b7aff;
  background: #f6f8fc;
}

/* Bottom-Left Refresh Pill */
.ts-refresh-pill {
  position: absolute;
  left: 12px;
  bottom: 52px;
  z-index: 1000;
  height: 32px;
  min-width: 78px;
  padding: 0 12px;
  background: #ffffff;
  border-radius: 4px;
  box-shadow: 0 2px 6px rgba(24, 39, 75, 0.14);
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  font-size: 12px;
  color: #4a597a;
  user-select: none;
}

.ts-refresh-pill .iconfont {
  font-size: 11px;
  color: #9ba1b6;
}

/* 6. RIGHT SLIDE-OVER VEHICLE DETAILS & DASHBOARD SETTINGS DRAWER (ts_03 & ts_04) */
.ts-detail-drawer {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: 365px;
  min-width: 365px;
  background: #f7f9fc;
  border-left: 1px solid #e6ebf5;
  box-shadow: -4px 0 16px rgba(24, 39, 75, 0.1);
  z-index: 1050;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* Vehicle Name Labels on Map (toggled via Scene Settings / Toolbox / Global Settings) */
/* Note: Do NOT override Leaflet's .leaflet-marker-icon position: absolute on .fleet-truck-marker */
:deep(.ts-marker-label) {
  display: none;
  position: absolute;
  top: 46px;
  left: 50%;
  transform: translateX(-50%);
  white-space: nowrap;
  background: rgba(255, 255, 255, 0.94);
  color: #1f2d4d;
  border: 1px solid rgba(59, 122, 255, 0.45);
  border-radius: 3px;
  padding: 1px 5px;
  font-size: 11px;
  font-weight: 600;
  line-height: 1.3;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.18);
  pointer-events: none;
  z-index: 600;
}
.ts-show-map-labels :deep(.ts-marker-label) {
  display: block;
}

.ts-drawer-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding: 14px 16px 10px;
  background: #ffffff;
  border-bottom: 1px solid #f0f2f7;
}

.ts-drawer-title-wrap {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.ts-drawer-name {
  font-size: 14px;
  font-weight: 700;
  color: #2f3b52;
}

.ts-drawer-imei {
  font-size: 12px;
  color: #9ba1b6;
}

.ts-drawer-close {
  border: 0;
  background: transparent;
  color: #6c7a96;
  cursor: pointer;
  padding: 4px;
}

.ts-drawer-close:hover {
  color: #2f3b52;
}

.ts-drawer-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ts-detail-card {
  background: #ffffff;
  border: 1px solid #edf0f7;
  border-radius: 8px;
  padding: 12px 14px;
}

.ts-status-banner-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.ts-status-banner-left {
  display: flex;
  align-items: center;
  gap: 6px;
}

.ts-banner-arrow {
  font-size: 18px;
  color: #4bce2f;
}

.ts-status-banner-left.parking .ts-banner-arrow { color: #f3294c; }
.ts-status-banner-left.idling .ts-banner-arrow { color: #f6ae00; }
.ts-status-banner-left.offline .ts-banner-arrow { color: #4a597a; }

.ts-banner-state {
  font-size: 15px;
  font-weight: 700;
  color: #2f3b52;
}

.ts-banner-acc {
  font-size: 12px;
  color: #6c7a96;
}

.ts-status-banner-speed {
  display: flex;
  align-items: baseline;
  gap: 3px;
  color: #2f3b52;
}

.ts-status-banner-speed strong {
  font-size: 16px;
  font-weight: 700;
}

.ts-status-banner-speed span {
  font-size: 12px;
  color: #6c7a96;
}

.ts-field-label {
  font-size: 12px;
  color: #6c7a96;
  margin-bottom: 6px;
}

.ts-address-val {
  font-size: 13px;
  font-weight: 700;
  color: #2f3b52;
  line-height: 1.5;
  margin-bottom: 12px;
}

.ts-coord-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
}

.ts-coord-header .ts-field-label {
  margin-bottom: 0;
}

.ts-unit-switch {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #6c7a96;
  cursor: pointer;
  user-select: none;
}

.ts-switch-track {
  width: 30px;
  height: 16px;
  border-radius: 10px;
  background: #c4c8d4;
  position: relative;
  transition: background 0.2s;
}

.ts-switch-track.on {
  background: #14213d;
}

.ts-switch-thumb {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #ffffff;
  transition: left 0.2s;
}

.ts-switch-track.on .ts-switch-thumb {
  left: 16px;
}

.ts-coord-val {
  font-size: 13px;
  font-weight: 700;
  color: #2f3b52;
}

.ts-card-section-title {
  margin: 0 0 10px;
  font-size: 14px;
  font-weight: 700;
  color: #2f3b52;
}

.ts-kv-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ts-kv-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 12px;
}

.ts-kv-row > span {
  color: #6c7a96;
}

.ts-kv-row > strong {
  color: #2f3b52;
  font-weight: 700;
  text-align: right;
}

.ts-signal-cell {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.ts-signal-bars {
  display: inline-flex;
  align-items: flex-end;
  gap: 2px;
  height: 12px;
}

.ts-signal-bars i {
  display: block;
  width: 3px;
  background: #dce2f0;
  border-radius: 1px;
}
.ts-signal-bars i:nth-child(1) { height: 4px; }
.ts-signal-bars i:nth-child(2) { height: 6px; }
.ts-signal-bars i:nth-child(3) { height: 9px; }
.ts-signal-bars i:nth-child(4) { height: 12px; }

.ts-signal-bars.bars-1 i:nth-child(-n+1) { background: #f3294c; }
.ts-signal-bars.bars-2 i:nth-child(-n+2) { background: #f6ae00; }
.ts-signal-bars.bars-3 i:nth-child(-n+3),
.ts-signal-bars.bars-4 i { background: #4bce2f; }

.ts-drawer-footer {
  background: #ffffff;
  border-top: 1px solid #eef1f7;
  padding: 10px 12px 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ts-drawer-actions {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 2px;
}

.ts-act-item {
  border: 0;
  background: transparent;
  padding: 4px 2px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  color: #3b7aff;
  cursor: pointer;
  font-size: 11px;
}

.ts-act-item .iconfont {
  font-size: 18px;
}

.ts-act-item:disabled,
.ts-act-item.disabled {
  color: #c4c8d4;
  cursor: not-allowed;
}

.ts-act-item span {
  color: #4a597a;
}

.ts-act-item:disabled span {
  color: #c4c8d4;
}

.ts-dashboard-btn-row {
  display: flex;
  justify-content: center;
}

.ts-dashboard-setting-btn {
  height: 32px;
  padding: 0 22px;
  border: 0;
  border-radius: 4px;
  background: #14213d;
  color: #ffffff;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.ts-dashboard-setting-btn:hover {
  background: #174e7a;
}

/* 7. LEAFLET POPUP STYLING */
:deep(.leaflet-popup-content-wrapper) {
  border-radius: 8px;
  box-shadow: 0 6px 20px rgba(24, 39, 75, 0.18);
  border: 1px solid #e6ebf5;
  padding: 0;
}

:deep(.ts-leaflet-popup) {
  min-width: 245px;
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
}

:deep(.ts-popup-head) {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 14px;
  background: #14213d;
  color: #ffffff;
  font-size: 13px;
}

:deep(.ts-popup-acc-tag) {
  background: rgba(255, 255, 255, 0.2);
  padding: 2px 7px;
  border-radius: 10px;
  font-size: 11px;
}

:deep(.ts-popup-rows) {
  padding: 10px 14px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 12px;
  color: #4a597a;
  background: #ffffff;
}

:deep(.ts-popup-rows > div) {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  line-height: 1.45;
}

:deep(.ts-popup-rows strong) {
  color: #2f3b52;
  font-weight: 600;
  text-align: left;
}

@media (max-width: 1024px) {
  .ts-navbar-list > li {
    padding: 0 10px;
    font-size: 13px;
  }
  .ts-account-col.fleet-sidebar {
    flex: 0 0 205px;
    width: 205px;
    min-width: 205px;
  }
  .ts-device-col.fleet-sidebar {
    flex: 0 0 285px;
    width: 285px;
    min-width: 285px;
  }
}

/* ============================================================================
   PHASE 2 FUNCTIONAL MODALS, POPOVERS, SUBPAGES, & DASHBOARD SETTINGS DRAWER
   ============================================================================ */

.ts-tree-row {
  position: relative;
}
.ts-tree-actions {
  margin-left: auto;
  display: none;
  align-items: center;
  gap: 2px;
}
.ts-tree-row:hover .ts-tree-actions {
  display: inline-flex;
}
.ts-tree-act-btn {
  border: 0;
  background: transparent;
  color: #6c7a96;
  cursor: pointer;
  padding: 2px 4px;
  border-radius: 3px;
  display: inline-flex;
  align-items: center;
}
.ts-tree-act-btn:hover {
  color: #3b7aff;
  background: #e1ebff;
}
.ts-tree-act-btn .iconfont {
  font-size: 13px;
}

.ts-clear-input-btn {
  position: absolute;
  right: 7px;
  border: 0;
  background: transparent;
  color: #9ba1b6;
  font-size: 16px;
  cursor: pointer;
  line-height: 1;
}
.ts-clear-input-btn:hover { color: #4a597a; }

/* Popovers */
.ts-global-search-anchor,
.ts-nav-anchor,
.ts-inline-pop-anchor {
  position: relative;
  display: inline-flex;
  align-items: center;
}

.ts-top-popover {
  position: absolute;
  top: 46px;
  right: 0;
  background: #ffffff;
  color: #2f3b52;
  border-radius: 8px;
  box-shadow: 0 8px 28px rgba(24, 39, 75, 0.2);
  border: 1px solid #e6ebf5;
  padding: 12px;
  z-index: 2200;
  min-width: 300px;
}
.ts-global-search-pop {
  left: 0;
  right: auto;
  width: 350px;
}
.ts-bell-pop {
  width: 340px;
}
.ts-user-menu-pop {
  width: 240px;
  padding: 8px;
}
.ts-user-menu-head {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px 10px;
  border-bottom: 1px solid #eef1f7;
  margin-bottom: 4px;
}
.ts-user-menu-head strong { display: block; font-size: 13px; color: #2f3b52; }
.ts-user-menu-head small { font-size: 11px; color: #9ba1b6; }

.ts-bell-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #ff4d4f;
  margin-left: -4px;
  margin-top: -10px;
}

.ts-pop-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
  font-size: 13px;
}
.ts-pop-close {
  border: 0;
  background: transparent;
  font-size: 18px;
  color: #6c7a96;
  cursor: pointer;
  line-height: 1;
}
.ts-pop-note,
.ts-rail-notice {
  font-size: 11.5px;
  line-height: 1.45;
  color: #5a6987;
  background: #f3f6fc;
  border: 1px solid #e2e8f5;
  border-radius: 6px;
  padding: 8px 10px;
  margin-bottom: 8px;
}
.ts-global-results {
  max-height: 280px;
  overflow-y: auto;
  margin-top: 8px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.ts-global-hit {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 7px 8px;
  border-radius: 5px;
  cursor: pointer;
}
.ts-global-hit:hover { background: #f3f7ff; }
.ts-global-hit strong { display: block; font-size: 12.5px; color: #2f3b52; }
.ts-global-hit small { font-size: 11px; color: #9ba1b6; }
.ts-pop-empty { text-align: center; font-size: 12px; color: #9ba1b6; padding: 14px; }

.ts-hit-badge {
  font-size: 11px;
  font-weight: 600;
  padding: 2px 7px;
  border-radius: 10px;
  color: #fff;
  background: #4a597a;
  white-space: nowrap;
}
.ts-hit-badge.online { background: #4bce2f; }
.ts-hit-badge.parking { background: #f3294c; }
.ts-hit-badge.idling { background: #f6ae00; }
.ts-hit-badge.offline { background: #4a597a; }

.ts-mini-popover {
  position: absolute;
  top: 28px;
  right: 0;
  background: #ffffff;
  border: 1px solid #e2e8f5;
  border-radius: 6px;
  box-shadow: 0 6px 20px rgba(24, 39, 75, 0.16);
  padding: 8px;
  z-index: 2100;
  min-width: 185px;
}
.ts-filter-popover { width: 225px; padding: 10px 12px; }
.ts-refresh-pop { bottom: 36px; top: auto; left: 0; right: auto; min-width: 130px; }
.ts-mini-pop-title {
  font-size: 12px;
  font-weight: 700;
  color: #2f3b52;
  margin-bottom: 8px;
}
.ts-mini-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 8px;
  font-size: 12px;
  color: #5a6987;
}
.ts-mini-field input,
.ts-mini-field select,
.ts-modal-input {
  height: 32px;
  padding: 0 9px;
  border: 1px solid #dce2f0;
  border-radius: 4px;
  font-size: 12px;
  color: #2f3b52;
  background: #fff;
  outline: none;
  box-sizing: border-box;
  width: 100%;
}
.ts-mini-field input:disabled {
  background: #f5f7fb;
  color: #7d8aa3;
}
.ts-mini-field input:focus,
.ts-mini-field select:focus,
.ts-modal-input:focus {
  border-color: #3b7aff;
}
.ts-mini-pop-actions {
  display: flex;
  justify-content: flex-end;
  gap: 6px;
  margin-top: 6px;
}

.ts-menu-row {
  width: 100%;
  border: 0;
  background: transparent;
  padding: 7px 10px;
  border-radius: 4px;
  font-size: 12px;
  color: #2f3b52;
  text-align: left;
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}
.ts-menu-row:hover,
.ts-menu-row.active {
  background: #eef4ff;
  color: #3b7aff;
}
.ts-menu-row.danger { color: #f3294c; }
.ts-menu-row.disabled,
.ts-menu-row:disabled {
  color: #b7c0d1;
  cursor: not-allowed;
  background: transparent;
}

.ts-group-block {
  margin-bottom: 6px;
}

/* Dashboard Setting Drawer (ts_04_dashboard_settings.png) */
.ts-dash-settings-drawer {
  background: #ffffff !important;
}
.ts-dash-tip-banner {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 14px 16px 10px;
  font-size: 12px;
  color: #4a597a;
  border-bottom: 1px solid #f0f2f7;
}
.ts-info-badge {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #4a597a;
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.ts-dash-sec-block {
  border-bottom: 1px solid #f0f2f7;
  padding-bottom: 8px;
}
.ts-dash-sec-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 4px;
}
.ts-dash-sec-left {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 13.5px;
  color: #2f3b52;
  cursor: pointer;
}
.ts-dash-sec-order {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.ts-order-btn {
  border: 1px solid #e2e8f5;
  background: #fff;
  color: #4a597a;
  border-radius: 3px;
  width: 20px;
  height: 20px;
  font-size: 11px;
  cursor: pointer;
  padding: 0;
}
.ts-order-btn:disabled { opacity: 0.35; cursor: not-allowed; }
.ts-grip-dots { color: #6c7a96; font-size: 13px; letter-spacing: -1px; margin-left: 2px; }
.ts-dash-fields-list {
  padding: 4px 0 4px 28px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.ts-dash-field-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12.5px;
  color: #4a597a;
  cursor: pointer;
}
.ts-dash-footer {
  padding: 10px 16px;
  border-top: 1px solid #eef1f7;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #fff;
}
.ts-dash-footer-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

/* Left Rail Single Panels */
.ts-single-rail-panel {
  width: 355px;
  flex-direction: column;
}
.ts-rail-body-pad {
  padding: 4px 14px 14px;
  overflow-y: auto;
  flex: 1;
}
.ts-rail-filter-bar {
  display: flex;
  gap: 4px;
  padding: 0 12px 8px;
}
.ts-alert-card {
  border: 1px solid #e8edf7;
  border-radius: 6px;
  padding: 9px 10px;
  margin-bottom: 7px;
  cursor: pointer;
  background: #fff;
}
.ts-alert-card:hover { background: #f6f9ff; border-color: #c8d8ff; }
.ts-alert-top { display: flex; justify-content: space-between; align-items: center; gap: 6px; font-size: 12.5px; color: #2f3b52; }
.ts-alert-sub { font-size: 12px; color: #4a597a; margin: 4px 0; }
.ts-alert-meta { font-size: 11px; color: #9ba1b6; }

/* Top-Nav Subpages (Device, Account, Report, Fleet, Video) */
.ts-subpage-wrap {
  flex: 1;
  min-height: 0;
  display: flex;
  gap: 10px;
  padding: 10px;
  background: #eff2f7;
  overflow: hidden;
}
.ts-subpage-tree {
  width: 250px;
  flex: 0 0 250px;
  background: #fff;
  border-radius: 6px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(24, 39, 75, 0.05);
}
.ts-subpage-main {
  flex: 1;
  min-width: 0;
  background: #fff;
  border-radius: 6px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(24, 39, 75, 0.05);
}
.ts-subpage-filterbar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 12px;
}
.ts-readonly-pill {
  margin-left: auto;
  font-size: 11px;
  color: #5a6987;
  background: #f1f5fc;
  border: 1px solid #dde5f4;
  padding: 4px 10px;
  border-radius: 12px;
}
.ts-table-scroll {
  flex: 1;
  min-height: 0;
  overflow: auto;
  border: 1px solid #eef1f7;
  border-radius: 4px;
}
.ts-data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
}
.ts-data-table th {
  position: sticky;
  top: 0;
  background: #f5f7fb;
  color: #4a597a;
  font-weight: 700;
  text-align: left;
  padding: 10px 10px;
  border-bottom: 1px solid #e5eaf3;
  white-space: nowrap;
}
.ts-data-table td {
  padding: 9px 10px;
  border-bottom: 1px solid #f1f4f9;
  color: #2f3b52;
  white-space: nowrap;
}
.ts-data-table tr:hover td { background: #f8faff; }
.ts-table-actions { display: flex; gap: 8px; }

.ts-kpi-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(120px, 1fr));
  gap: 12px;
  margin-bottom: 16px;
}
.ts-kpi-card {
  background: #f7f9fc;
  border: 1px solid #e6ecf7;
  border-radius: 8px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.ts-kpi-card span { font-size: 12px; color: #6c7a96; }
.ts-kpi-card strong { font-size: 24px; color: #2f3b52; }
.ts-kpi-card.online strong { color: #4bce2f; }
.ts-kpi-card.moving strong { color: #3b7aff; }
.ts-kpi-card.parking strong { color: #f3294c; }
.ts-fleet-panels-row { display: flex; gap: 14px; overflow-y: auto; }

/* Modals & Buttons */
.ts-modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.42);
  z-index: 3000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}
.ts-modal-dialog {
  width: 100%;
  max-width: 580px;
  background: #ffffff;
  border-radius: 8px;
  box-shadow: 0 14px 40px rgba(15, 23, 42, 0.25);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.ts-modal-header {
  padding: 14px 18px;
  border-bottom: 1px solid #eef1f7;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 14px;
  color: #2f3b52;
}
.ts-modal-tabs {
  display: flex;
  gap: 18px;
  padding: 0 18px;
  border-bottom: 1px solid #eef1f7;
}
.ts-modal-tabs button {
  border: 0;
  background: transparent;
  padding: 10px 2px;
  font-size: 13px;
  color: #6c7a96;
  cursor: pointer;
  border-bottom: 2px solid transparent;
}
.ts-modal-tabs button.active {
  color: #3b7aff;
  border-bottom-color: #3b7aff;
  font-weight: 600;
}
.ts-modal-body {
  padding: 16px 18px;
  max-height: 68vh;
  overflow-y: auto;
}
.ts-form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px 14px;
}
.ts-modal-footer {
  padding: 12px 18px;
  border-top: 1px solid #eef1f7;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.ts-btn-primary {
  height: 32px;
  padding: 0 16px;
  border: 0;
  border-radius: 4px;
  background: #14213d;
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}
.ts-btn-primary:hover { background: #174e7a; }
.ts-btn-ghost {
  height: 32px;
  padding: 0 14px;
  border: 1px solid #dce2f0;
  border-radius: 4px;
  background: #fff;
  color: #4a597a;
  font-size: 12px;
  cursor: pointer;
}
.ts-btn-ghost:hover { border-color: #3b7aff; color: #3b7aff; }
.ts-link-btn {
  border: 0;
  background: transparent;
  color: #3b7aff;
  font-size: 12px;
  cursor: pointer;
  padding: 2px 4px;
}
.ts-link-btn:hover { text-decoration: underline; }
.ts-link-btn.muted,
.ts-link-btn:disabled {
  color: #b7c0d1;
  cursor: not-allowed;
  text-decoration: none;
}

.ts-toast {
  position: fixed;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(30, 41, 59, 0.92);
  color: #ffffff;
  font-size: 12.5px;
  padding: 8px 18px;
  border-radius: 20px;
  z-index: 4000;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.2);
}


/* Exact Parity Styles (Bell Tabs, Map Toolbox Popper, Device 3-Col Batch Ribbon, Report Cards, Fleet Hero, Global Settings, App Icon Picker) */
.ts-alarm-option-tab {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding-bottom: 8px;
  border-bottom: 1px solid #eef1f7;
  font-size: 13px;
}
.ts-alarm-tab {
  color: #6c7a96;
  cursor: pointer;
  font-weight: 500;
}
.ts-alarm-tab.active {
  color: #3b7aff;
  font-weight: 700;
}
.ts-alarm-sep { color: #dce2f0; }
.ts-alarm-more-foot {
  border-top: 1px solid #eef1f7;
  padding-top: 8px;
  margin-top: 6px;
  text-align: center;
}

.ts-map-toolbox-anchor {
  position: relative;
}
.ts-map-toolbox-popper {
  position: absolute;
  right: 42px;
  top: 0;
  display: flex;
  flex-direction: row;
  gap: 6px;
  background: #ffffff;
  padding: 4px;
  border-radius: 6px;
  box-shadow: 0 4px 14px rgba(24, 39, 75, 0.16);
}

.ts-dev-batch-ribbon {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  padding: 10px 0;
  border-top: 1px solid #f0f2f7;
  border-bottom: 1px solid #f0f2f7;
  margin-bottom: 10px;
}
.ts-batch-col {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  justify-content: center;
  border-right: 1px solid #f0f2f7;
  padding-right: 8px;
}
.ts-batch-col:last-child { border-right: 0; padding-right: 0; }
.ts-batch-btn {
  height: 28px;
  padding: 0 12px;
  border: 0;
  border-radius: 4px;
  background: #ebf2ff;
  color: #8ea9e6;
  font-size: 12px;
  cursor: not-allowed;
}
.ts-batch-btn.active-local {
  background: #14213d;
  color: #ffffff;
  cursor: pointer;
}
.ts-batch-btn.active-local:hover { background: #174e7a; }
.ts-table-export-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.ts-saved-report-card {
  border: 1px solid #e6ebf5;
  border-radius: 6px;
  padding: 10px 12px;
  margin-bottom: 8px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 4px;
  background: #fff;
}
.ts-saved-report-card:hover,
.ts-saved-report-card.active {
  border-color: #3b7aff;
  background: #f5f9ff;
}
.ts-saved-report-card strong { font-size: 13px; color: #2f3b52; }
.ts-saved-report-card small { font-size: 11px; color: #9ba1b6; }

.ts-fleet-top-cards {
  display: grid;
  grid-template-columns: 1.5fr 1fr 1fr 1fr;
  gap: 12px;
}
.ts-fleet-hero-card {
  background: linear-gradient(135deg, #14213d 0%, #174e7a 100%);
  color: #ffffff;
  border-radius: 8px;
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 126px;
}
.ts-hero-cols {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}
.ts-hero-cols span { display: block; font-size: 12.5px; opacity: 0.9; margin-bottom: 10px; }
.ts-hero-cols strong { font-size: 28px; display: inline-flex; align-items: center; gap: 8px; }
.ts-hero-date { font-size: 11.5px; opacity: 0.85; margin-top: 12px; }

.ts-fleet-metric-card {
  background: #ffffff;
  border-radius: 8px;
  padding: 18px;
  box-shadow: 0 2px 8px rgba(24, 39, 75, 0.05);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 126px;
}
.ts-metric-head { display: flex; justify-content: space-between; align-items: center; font-size: 13px; color: #4a597a; }
.ts-metric-val { font-size: 24px; color: #2f3b52; margin: 10px 0; }
.ts-metric-chip { align-self: flex-start; font-size: 11px; color: #3b7aff; background: #eef4ff; padding: 3px 10px; border-radius: 4px; }

.ts-gs-group-hdr {
  background: #3b7aff;
  color: #ffffff;
  font-size: 13px;
  font-weight: 600;
  padding: 10px 14px;
  border-radius: 6px;
  margin-bottom: 6px;
}
.ts-profile-form {
  max-width: 580px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.ts-pf-row {
  display: grid;
  grid-template-columns: 165px 1fr;
  align-items: center;
  gap: 14px;
  font-size: 13px;
  color: #4a597a;
}
.ts-pf-row > label { text-align: right; }
.ts-pf-row input[type="text"],
.ts-pf-row select {
  height: 36px;
  padding: 0 12px;
  border: 1px solid #dce2f0;
  border-radius: 4px;
  font-size: 13px;
  color: #2f3b52;
  background: #fff;
}
.ts-pf-row input:disabled { background: #f5f7fb; color: #8c96ad; }
.ts-radio-row { display: flex; gap: 18px; align-items: center; }
.ts-radio-row label { display: inline-flex; align-items: center; gap: 6px; cursor: pointer; }

.ts-app-icon-picker {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 4px;
}
.ts-app-icon-chip {
  width: 34px;
  height: 34px;
  border-radius: 6px;
  border: 1px solid #e2e8f5;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #9ba1b6;
  background: #f8faff;
}
.ts-app-icon-chip.current {
  border-color: #3b7aff;
  background: #eaf1ff;
  color: #3b7aff;
}
.ts-app-icon-chip .iconfont { font-size: 18px; }

</style>
