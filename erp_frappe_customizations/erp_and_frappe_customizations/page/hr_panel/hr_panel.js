frappe.pages['hr-panel'].on_page_load = function(wrapper) {
    frappe.ui.make_app_page({
        parent: wrapper,
        title: 'HR Panel',
        single_column: true
    });

    $(wrapper).find('.page-content').html(`
        <div class="hr-layout">
            <!-- Sidebar -->
            <div class="hr-sidebar">
                <div class="hr-sidebar-title">HR Panel</div>
                <nav>
                    <a class="hr-nav-link active" data-tab="dashboard">
                        <span class="hr-nav-icon">⊞</span> Dashboard
                    </a>
                    <a class="hr-nav-link" data-tab="employees">
                        <span class="hr-nav-icon">👤</span> Employee List
                    </a>
                    <a class="hr-nav-link" data-tab="attendance">
                        <span class="hr-nav-icon">📋</span> Attendance
                    </a>
                    <a class="hr-nav-link" data-tab="timesheet">
                        <span class="hr-nav-icon">⏱</span> Timesheet
                    </a>
                    <a class="hr-nav-link" data-tab="payroll">
                        <span class="hr-nav-icon">💰</span> Payroll
                    </a>
                </nav>
            </div>

            <!-- Main Content -->
            <div class="hr-main">
                <!-- Dashboard Tab -->
                <div class="hr-tab-content" id="tab-dashboard">
                    <div class="hr-header">
                        <h4>Welcome HR Manager 👋</h4>
                        <p>Manage attendance, employees & payroll</p>
                    </div>
                    <div class="hr-cards" id="dashboard-cards">
                        <div class="hr-card"><div class="hr-card-label">Total Employees</div><div class="hr-card-value" id="dash-emp">...</div></div>
                        <div class="hr-card"><div class="hr-card-label">Present Today</div><div class="hr-card-value" id="dash-present">...</div></div>
                        <div class="hr-card"><div class="hr-card-label">On Leave</div><div class="hr-card-value" id="dash-leave">...</div></div>
                        <div class="hr-card"><div class="hr-card-label">Salary Slips (This Month)</div><div class="hr-card-value" id="dash-slips">...</div></div>
                    </div>
                </div>

                <!-- Employees Tab -->
                <div class="hr-tab-content" id="tab-employees" style="display:none">
                    <div class="hr-header">
                        <h4>Employee List</h4>
                        <p>All active employees</p>
                    </div>
                    <div id="employee-list-container">
                        <p style="color:gray">Loading...</p>
                    </div>
                </div>

                <!-- Attendance Tab -->
                <div class="hr-tab-content" id="tab-attendance" style="display:none">
                    <div class="hr-header">
                        <h4>Attendance Dashboard</h4>
                        <p>Today's attendance overview</p>
                    </div>
                    <div class="hr-cards">
                        <div class="hr-card hr-card-green"><div class="hr-card-label">Present</div><div class="hr-card-value" id="att-present">...</div></div>
                        <div class="hr-card hr-card-red"><div class="hr-card-label">Absent</div><div class="hr-card-value" id="att-absent">...</div></div>
                        <div class="hr-card hr-card-amber"><div class="hr-card-label">On Leave</div><div class="hr-card-value" id="att-leave">...</div></div>
                        <div class="hr-card hr-card-blue"><div class="hr-card-label">Work From Home</div><div class="hr-card-value" id="att-wfh">...</div></div>
                    </div>
                    <div id="attendance-list" style="margin-top:24px"></div>
                </div>

                <!-- Timesheet Tab -->
                <div class="hr-tab-content" id="tab-timesheet" style="display:none">
                    <div class="hr-header">
                        <h4>Timesheet</h4>
                        <p>Employee time entries</p>
                    </div>
                    <div id="timesheet-container"><p style="color:gray">Loading...</p></div>
                </div>

                <!-- Payroll Tab -->
                <div class="hr-tab-content" id="tab-payroll" style="display:none">
                    <div class="hr-header">
                        <h4>Payroll Dashboard</h4>
                        <p>Salary and payroll overview</p>
                    </div>
                    <div class="hr-cards">
                        <div class="hr-card"><div class="hr-card-label">Total Declaration Submitted</div><div class="hr-card-value" id="pay-declaration">...</div></div>
                        <div class="hr-card"><div class="hr-card-label">Total Salary Structure</div><div class="hr-card-value" id="pay-structure">...</div></div>
                        <div class="hr-card"><div class="hr-card-label">Total Incentive Given (Last Month)</div><div class="hr-card-value" id="pay-incentive">...</div></div>
                        <div class="hr-card"><div class="hr-card-label">Total Outgoing Salary (Last Month)</div><div class="hr-card-value" id="pay-outgoing">...</div></div>
                    </div>
                </div>
            </div>
        </div>
    `);

    // Tab switching
    $(wrapper).on('click', '.hr-nav-link', function() {
        var tab = $(this).data('tab');
        $(wrapper).find('.hr-nav-link').removeClass('active');
        $(this).addClass('active');
        $(wrapper).find('.hr-tab-content').hide();
        $(wrapper).find('#tab-' + tab).show();
        load_tab_data(tab);
    });

    // Load initial data
    load_tab_data('dashboard');

    function load_tab_data(tab) {
        if (tab === 'dashboard') load_dashboard();
        else if (tab === 'employees') load_employees();
        else if (tab === 'attendance') load_attendance();
        else if (tab === 'timesheet') load_timesheet();
        else if (tab === 'payroll') load_payroll();
    }

    function load_dashboard() {
        frappe.call({ method: 'frappe.client.get_count', args: { doctype: 'Employee', filters: { status: 'Active' } },
            callback: r => $('#dash-emp').text(r.message || 0) });
        frappe.call({ method: 'frappe.client.get_count', args: { doctype: 'Attendance', filters: { attendance_date: frappe.datetime.get_today(), status: 'Present' } },
            callback: r => $('#dash-present').text(r.message || 0) });
        frappe.call({ method: 'frappe.client.get_count', args: { doctype: 'Attendance', filters: { attendance_date: frappe.datetime.get_today(), status: 'On Leave' } },
            callback: r => $('#dash-leave').text(r.message || 0) });
        frappe.call({ method: 'frappe.client.get_count', args: { doctype: 'Salary Slip', filters: { docstatus: 1, start_date: ['>=', frappe.datetime.month_start()] } },
            callback: r => $('#dash-slips').text(r.message || 0) });
    }

    function load_employees() {
        frappe.call({
            method: 'frappe.client.get_list',
            args: { doctype: 'Employee', filters: { status: 'Active' }, fields: ['employee_name', 'designation', 'department', 'date_of_joining'], limit: 20 },
            callback: function(r) {
                if (!r.message || !r.message.length) {
                    $('#employee-list-container').html('<p style="color:gray">No employees found.</p>');
                    return;
                }
                var rows = r.message.map(e => `
                    <tr>
                        <td>${e.employee_name}</td>
                        <td>${e.designation || '-'}</td>
                        <td>${e.department || '-'}</td>
                        <td>${e.date_of_joining || '-'}</td>
                    </tr>`).join('');
                $('#employee-list-container').html(`
                    <table class="hr-table">
                        <thead><tr><th>Name</th><th>Designation</th><th>Department</th><th>Joining Date</th></tr></thead>
                        <tbody>${rows}</tbody>
                    </table>`);
            }
        });
    }

    function load_attendance() {
        var today = frappe.datetime.get_today();
        ['Present','Absent','On Leave','Work From Home'].forEach(function(status, i) {
            var id = ['att-present','att-absent','att-leave','att-wfh'][i];
            frappe.call({ method: 'frappe.client.get_count', args: { doctype: 'Attendance', filters: { attendance_date: today, status: status } },
                callback: r => $('#'+id).text(r.message || 0) });
        });
        frappe.call({
            method: 'frappe.client.get_list',
            args: { doctype: 'Attendance', filters: { attendance_date: today }, fields: ['employee_name', 'status', 'attendance_date'], limit: 20 },
            callback: function(r) {
                if (!r.message || !r.message.length) {
                    $('#attendance-list').html('<p style="color:gray">No attendance records for today.</p>');
                    return;
                }
                var rows = r.message.map(a => `
                    <tr>
                        <td>${a.employee_name}</td>
                        <td><span class="hr-badge hr-badge-${a.status.toLowerCase().replace(' ','-')}">${a.status}</span></td>
                        <td>${a.attendance_date}</td>
                    </tr>`).join('');
                $('#attendance-list').html(`
                    <table class="hr-table">
                        <thead><tr><th>Employee</th><th>Status</th><th>Date</th></tr></thead>
                        <tbody>${rows}</tbody>
                    </table>`);
            }
        });
    }

    function load_timesheet() {
        frappe.call({
            method: 'frappe.client.get_list',
            args: { doctype: 'Timesheet', fields: ['employee', 'total_hours', 'start_date', 'end_date', 'status'], limit: 20 },
            callback: function(r) {
                if (!r.message || !r.message.length) {
                    $('#timesheet-container').html('<p style="color:gray">No timesheets found.</p>');
                    return;
                }
                var rows = r.message.map(t => `
                    <tr>
                        <td>${t.employee || '-'}</td>
                        <td>${t.total_hours || 0} hrs</td>
                        <td>${t.start_date || '-'}</td>
                        <td>${t.end_date || '-'}</td>
                        <td>${t.status || '-'}</td>
                    </tr>`).join('');
                $('#timesheet-container').html(`
                    <table class="hr-table">
                        <thead><tr><th>Employee</th><th>Total Hours</th><th>Start</th><th>End</th><th>Status</th></tr></thead>
                        <tbody>${rows}</tbody>
                    </table>`);
            }
        });
    }

    function load_payroll() {
        frappe.call({ method: 'frappe.client.get_count', args: { doctype: 'Employee Tax Exemption Declaration', filters: { docstatus: 1 } },
            callback: r => $('#pay-declaration').text(r.message || 0) });
        frappe.call({ method: 'frappe.client.get_count', args: { doctype: 'Salary Structure', filters: { is_active: 'Yes' } },
            callback: r => $('#pay-structure').text(r.message || 0) });
        frappe.call({ method: 'frappe.client.get_count', args: { doctype: 'Additional Salary', filters: { payroll_date: ['>=', frappe.datetime.month_start(frappe.datetime.add_months(frappe.datetime.get_today(), -1))] } },
            callback: r => $('#pay-incentive').text(r.message || 0) });
        frappe.call({ method: 'frappe.client.get_count', args: { doctype: 'Salary Slip', filters: { docstatus: 1, start_date: ['>=', frappe.datetime.month_start(frappe.datetime.add_months(frappe.datetime.get_today(), -1))] } },
            callback: r => $('#pay-outgoing').text(r.message || 0) });
    }
};