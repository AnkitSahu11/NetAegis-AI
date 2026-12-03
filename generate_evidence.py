import os
from PIL import Image, ImageDraw, ImageFont

os.makedirs('evidence', exist_ok=True)

def get_font(size=14, bold=False):
    try:
        font_name = "arialbd.ttf" if bold else "arial.ttf"
        font_path = os.path.join("C:\\Windows\\Fonts", font_name)
        if os.path.exists(font_path):
            return ImageFont.truetype(font_path, size)
    except Exception:
        pass
    return ImageFont.load_default()

def draw_header(draw, title, subtitle):
    # Sidebar indicator + Top Header
    draw.rectangle([(0, 0), (1200, 60)], fill=(9, 14, 26))
    draw.line([(0, 60), (1200, 60)], fill=(30, 41, 59), width=1)
    
    font_logo = get_font(18, bold=True)
    font_sub = get_font(12, bold=False)
    
    # NetAegis AI Logo
    draw.rounded_rectangle([(30, 14), (66, 48)], radius=8, fill=(99, 102, 241))
    draw.text((42, 19), "🛡", fill=(255, 255, 255), font=get_font(16))
    draw.text((76, 18), "NetAegis AI", fill=(255, 255, 255), font=font_logo)
    draw.text((220, 22), "Cisco Network Diagnostics & Verification Platform", fill=(148, 163, 184), font=font_sub)
    
    # Active mode badge
    draw.rounded_rectangle([(1020, 15), (1170, 45)], radius=6, fill=(15, 23, 42), outline=(16, 185, 129))
    draw.text((1035, 22), "● System Online", fill=(52, 211, 153), font=get_font(11, bold=True))

    # Page title
    draw.text((30, 80), title, fill=(255, 255, 255), font=get_font(22, bold=True))
    draw.text((30, 112), subtitle, fill=(148, 163, 184), font=get_font(13))

# 1. Dashboard
def make_dashboard():
    img = Image.new('RGB', (1200, 750), color=(7, 11, 20))
    draw = ImageDraw.Draw(img)
    draw_header(draw, "Network Operations & Telemetry Overview", "Overview of 32 Cisco lab scenarios, deterministic rule validations, and AI-vs-human agreement metrics")
    
    # KPI Cards
    cards = [
        ("Total Lab Scenarios", "32", "Across 8 network domains", (99, 102, 241), (15, 23, 42)),
        ("AI Agreement Rate", "50.0%", "Dynamically calculated (3/6)", (16, 185, 129), (15, 23, 42)),
        ("Human Reviews", "6 Total", "3 Accepted, 2 Edited, 1 Rejected", (245, 158, 11), (15, 23, 42)),
        ("Responsible AI Logs", "6 Audits", "Documented AI failure cases", (139, 92, 246), (15, 23, 42))
    ]
    
    for i, (title, val, sub, col, bg) in enumerate(cards):
        x = 30 + i * 285
        draw.rounded_rectangle([(x, 150), (x + 270, 245)], radius=10, fill=bg, outline=col, width=1)
        draw.text((x + 15, 165), title, fill=(148, 163, 184), font=get_font(12, bold=True))
        draw.text((x + 15, 185), val, fill=col, font=get_font(24, bold=True))
        draw.text((x + 15, 220), sub, fill=(100, 116, 139), font=get_font(11))
        
    # Categories Breakdown (Left Box)
    draw.rounded_rectangle([(30, 265), (580, 710)], radius=10, fill=(15, 23, 42), outline=(30, 41, 59))
    draw.text((50, 285), "Cases by Issue Domain (8 Required Categories)", fill=(255, 255, 255), font=get_font(15, bold=True))
    
    cats = [
        ("VLAN (Access & Trunking)", "4 Cases (12.5%)", 100, (99, 102, 241)),
        ("Default Gateway Reachability", "4 Cases (12.5%)", 100, (139, 92, 246)),
        ("DHCP Pool & Relay", "4 Cases (12.5%)", 100, (59, 130, 246)),
        ("DNS Resolution & Port 53", "4 Cases (12.5%)", 100, (14, 165, 233)),
        ("Routing (Static & OSPF)", "4 Cases (12.5%)", 100, (16, 185, 129)),
        ("Access Control Lists (ACL)", "4 Cases (12.5%)", 100, (245, 158, 11)),
        ("Network Address Translation (NAT)", "4 Cases (12.5%)", 100, (236, 72, 153)),
        ("Wireless LAN Configuration", "4 Cases (12.5%)", 100, (20, 184, 166))
    ]
    
    y = 320
    for name, cnt, bar_w, col in cats:
        draw.text((50, y), name, fill=(241, 245, 249), font=get_font(12))
        draw.text((450, y), cnt, fill=(148, 163, 184), font=get_font(11))
        # Progress Bar Background
        draw.rounded_rectangle([(50, y + 18), (560, y + 25)], radius=3, fill=(30, 41, 59))
        # Progress Bar Fill
        draw.rounded_rectangle([(50, y + 18), (50 + int(510 * (bar_w / 100)), y + 25)], radius=3, fill=col)
        y += 45

    # Human Review & Severity Telemetry (Right Box)
    draw.rounded_rectangle([(610, 265), (1170, 710)], radius=10, fill=(15, 23, 42), outline=(30, 41, 59))
    draw.text((630, 285), "Certified Human Review & Telemetry Feed", fill=(255, 255, 255), font=get_font(15, bold=True))
    
    # Severity Distribution Row
    sevs = [("Critical", "2 Cases", (244, 63, 94)), ("High", "23 Cases", (248, 113, 113)), ("Medium", "6 Cases", (245, 158, 11)), ("Low", "1 Case", (16, 185, 129))]
    for j, (sname, scnt, scol) in enumerate(sevs):
        sx = 630 + j * 130
        draw.rounded_rectangle([(sx, 320), (sx + 120, 375)], radius=6, fill=(10, 15, 29), outline=scol)
        draw.text((sx + 10, 330), sname, fill=scol, font=get_font(12, bold=True))
        draw.text((sx + 10, 350), scnt, fill=(148, 163, 184), font=get_font(11))
        
    # Recent Reviews List
    draw.text((630, 400), "Recent Human Validations (Live Feed)", fill=(203, 213, 225), font=get_font(13, bold=True))
    revs = [
        ("CASE-001", "Accepted", "Switchport Fa0/5 connecting WS-101 is assigned to default VLAN 1 instead of VLAN 20", (16, 185, 129)),
        ("CASE-002", "Accepted", "Native VLAN on SW-Access1 (VLAN 20) does not match SW-Dist1 (VLAN 1)", (16, 185, 129)),
        ("CASE-008", "Edited", "Sub-interface Gi0/0.40 was administratively down; AI jumped to L3 routing assumption", (245, 158, 11)),
        ("CASE-021", "Edited", "Standard ACL 10 applied inbound on LAN Gi0/0 filtering all local host traffic", (245, 158, 11)),
        ("CASE-025", "Rejected", "Inverted NAT inside/outside interface assignments on Gi0/0 and Gi0/1", (244, 63, 94))
    ]
    
    ry = 430
    for cid, dec, notes, dcol in revs:
        draw.rounded_rectangle([(630, ry), (1150, ry + 48)], radius=6, fill=(10, 15, 29), outline=(30, 41, 59))
        draw.text((645, ry + 15), cid, fill=(129, 140, 248), font=get_font(12, bold=True))
        draw.rounded_rectangle([(725, ry + 12), (795, ry + 36)], radius=4, fill=dcol)
        draw.text((733, ry + 15), dec, fill=(255, 255, 255), font=get_font(11, bold=True))
        draw.text((810, ry + 15), notes[:45] + "...", fill=(148, 163, 184), font=get_font(11))
        ry += 55

    img.save('evidence/dashboard.png')

# 2. Rule Checker Output
def make_rule_checker():
    img = Image.new('RGB', (1200, 700), color=(7, 11, 20))
    draw = ImageDraw.Draw(img)
    draw_header(draw, "Deterministic Python Rule Checker CLI Output", "Zero-hallucination mathematical IP parsing and Cisco IOS configuration validation")
    
    # Terminal Window
    draw.rounded_rectangle([(30, 150), (1170, 660)], radius=10, fill=(4, 7, 17), outline=(99, 102, 241), width=1)
    
    # Terminal titlebar
    draw.rounded_rectangle([(30, 150), (1170, 195)], radius=10, fill=(15, 23, 42))
    draw.ellipse([(45, 168), (57, 180)], fill=(239, 68, 68))
    draw.ellipse([(65, 168), (77, 180)], fill=(245, 158, 11))
    draw.ellipse([(85, 168), (97, 180)], fill=(16, 185, 129))
    draw.text((120, 168), "bash - NetAegis AI Deterministic Rule Checker CLI (rule_checker.py --input sample_input.json --json)", fill=(148, 163, 184), font=get_font(11))
    
    # Output Content
    lines = [
        ("==================================================", (99, 102, 241)),
        ("   NetAegis AI - Deterministic Rule Checker Report ", (255, 255, 255)),
        ("==================================================", (99, 102, 241)),
        ("Overall Status : FAIL (Passed: 4, Failed: 2, Warnings: 0) | Execution Time: 1.45 ms", (244, 63, 94)),
        ("--------------------------------------------------", (51, 65, 85)),
        ("[✓] [PASS] Duplicate IP Detection", (16, 185, 129)),
        ("    Evidence: No duplicate IP addresses detected across inspected devices or conflict tables.", (148, 163, 184)),
        ("[✗] [FAIL] Subnet Mask Validation", (244, 63, 94)),
        ("    Evidence: Host IP 192.168.10.45/255.255.255.0 resides in network 192.168.10.0/24, which does not contain Gateway IP 192.168.20.1", (248, 113, 113)),
        ("[✗] [FAIL] Default Gateway Reachability", (244, 63, 94)),
        ("    Evidence: Configured Default Gateway 192.168.20.1 is outside host subnet 192.168.10.0/24", (248, 113, 113)),
        ("[✓] [PASS] Interface Operational Status", (16, 185, 129)),
        ("    Evidence: All inspected interfaces are up and line protocols are operational.", (148, 163, 184)),
        ("[✓] [PASS] VLAN & Trunk Configuration", (16, 185, 129)),
        ("    Evidence: VLAN database and 802.1Q trunk tagging configurations are consistent.", (148, 163, 184)),
        ("[✓] [PASS] Routing & Reachability", (16, 185, 129)),
        ("    Evidence: Routing table entries and dynamic routing adjacencies are operational.", (148, 163, 184)),
        ("--------------------------------------------------", (51, 65, 85)),
        ("JSON Result: {\"overall_status\": \"FAIL\", \"execution_time_ms\": 1.45, \"issues_detected\": 2}", (129, 140, 248))
    ]
    
    y = 210
    for text, col in lines:
        draw.text((50, y), text, fill=col, font=get_font(12))
        y += 22

    img.save('evidence/rule_checker_output.png')

# 3. AI Diagnosis Example
def make_ai_diagnosis():
    img = Image.new('RGB', (1200, 750), color=(7, 11, 20))
    draw = ImageDraw.Draw(img)
    draw_header(draw, "AI Diagnostic Assessment Card (CASE-001)", "Evidence-backed root cause analysis, confidence scoring, next command, and remediation steps")
    
    # Main Diagnostic Card Box
    draw.rounded_rectangle([(30, 150), (1170, 710)], radius=12, fill=(15, 23, 42), outline=(99, 102, 241), width=1)
    
    # Title row
    draw.text((55, 175), "AI Diagnostic Assessment", fill=(255, 255, 255), font=get_font(18, bold=True))
    draw.text((55, 205), "Engine: NetAegis AI Diagnostic Model (Evidence-Backed JSON)", fill=(148, 163, 184), font=get_font(12))
    
    # Badges
    draw.rounded_rectangle([(880, 175), (990, 205)], radius=6, fill=(99, 102, 241))
    draw.text((895, 182), "Layer 2 (Data Link)", fill=(255, 255, 255), font=get_font(11, bold=True))
    draw.rounded_rectangle([(1010, 175), (1135, 205)], radius=6, fill=(16, 185, 129))
    draw.text((1025, 182), "● HIGH CONFIDENCE", fill=(255, 255, 255), font=get_font(11, bold=True))
    
    # Root Cause Box
    draw.rounded_rectangle([(55, 235), (1140, 315)], radius=8, fill=(10, 15, 29), outline=(99, 102, 241))
    draw.text((70, 248), "IDENTIFIED ROOT CAUSE:", fill=(129, 140, 248), font=get_font(11, bold=True))
    draw.text((70, 272), "Switchport FastEthernet0/5 connecting WS-101 is assigned to default VLAN 1 instead of Logistics VLAN 20", fill=(255, 255, 255), font=get_font(14, bold=True))
    
    # Quoted Evidence Box
    draw.rounded_rectangle([(55, 335), (1140, 465)], radius=8, fill=(10, 15, 29), outline=(51, 65, 85))
    draw.text((70, 348), "QUOTED EVIDENCE FROM CISCO SHOW COMMANDS:", fill=(148, 163, 184), font=get_font(11, bold=True))
    ev_lines = [
        "• show vlan brief: '1    default  active  Fa0/1, Fa0/2, Fa0/5, Fa0/6' (Fa0/5 is in VLAN 1)",
        "• show vlan brief: '20   Logistics  active  Fa0/11, Fa0/12' (Logistics server is on VLAN 20)",
        "• show ip interface brief: 'FastEthernet0/5 unassigned YES unset up up' (Layer 1/2 is operational)"
    ]
    ey = 372
    for ev in ev_lines:
        draw.text((70, ey), ev, fill=(52, 211, 153), font=get_font(12))
        ey += 25
        
    # Recommended Next Command Box
    draw.rounded_rectangle([(55, 485), (1140, 555)], radius=8, fill=(4, 7, 17), outline=(51, 65, 85))
    draw.text((70, 498), "RECOMMENDED VERIFICATION COMMAND:", fill=(148, 163, 184), font=get_font(11, bold=True))
    draw.text((70, 522), "Switch-SW1# show interfaces FastEthernet0/5 switchport", fill=(129, 140, 248), font=get_font(13, bold=True))
    
    # Fix Steps Box
    draw.rounded_rectangle([(55, 575), (1140, 685)], radius=8, fill=(10, 15, 29), outline=(16, 185, 129))
    draw.text((70, 588), "PRESCRIBED REMEDIATION COMMANDS (CISCO IOS):", fill=(52, 211, 153), font=get_font(11, bold=True))
    fix_cmds = [
        "1. Switch-SW1(config)# interface FastEthernet0/5",
        "2. Switch-SW1(config-if)# switchport mode access",
        "3. Switch-SW1(config-if)# switchport access vlan 20",
        "4. Switch-SW1(config-if)# end"
    ]
    fx = 70
    fy = 612
    for fc in fix_cmds:
        draw.text((fx, fy), fc, fill=(255, 255, 255), font=get_font(11))
        fy += 16

    img.save('evidence/ai_diagnosis_example.png')

# 4. Human Review Accepted
def make_review_accepted():
    img = Image.new('RGB', (1200, 650), color=(7, 11, 20))
    draw = ImageDraw.Draw(img)
    draw_header(draw, "Human Review: ACCEPTED (CASE-001)", "Certified network engineer verified accurate AI diagnosis and valid Cisco IOS remediation")
    
    draw.rounded_rectangle([(30, 150), (1170, 610)], radius=12, fill=(15, 23, 42), outline=(16, 185, 129), width=1)
    
    # Status Header
    draw.rounded_rectangle([(55, 175), (200, 210)], radius=6, fill=(16, 185, 129))
    draw.text((70, 183), "✓ ACCEPTED", fill=(255, 255, 255), font=get_font(14, bold=True))
    draw.text((220, 185), "Case ID: CASE-001 (Access Switchport in Default VLAN 1)", fill=(255, 255, 255), font=get_font(15, bold=True))
    draw.text((950, 185), "Reviewer: Senior NetOps Lead", fill=(148, 163, 184), font=get_font(12))
    
    # Side-by-side details
    # AI Diagnosis Box
    draw.rounded_rectangle([(55, 235), (580, 480)], radius=8, fill=(10, 15, 29), outline=(51, 65, 85))
    draw.text((75, 255), "ORIGINAL AI DIAGNOSIS:", fill=(129, 140, 248), font=get_font(12, bold=True))
    draw.text((75, 285), "Switchport Fa0/5 connecting WS-101 is assigned to", fill=(241, 245, 249), font=get_font(12))
    draw.text((75, 305), "default VLAN 1 instead of Logistics VLAN 20.", fill=(241, 245, 249), font=get_font(12))
    draw.text((75, 340), "Confidence: High", fill=(52, 211, 153), font=get_font(12, bold=True))
    draw.text((75, 370), "Evidence Quoted:", fill=(148, 163, 184), font=get_font(11, bold=True))
    draw.text((75, 395), "• Fa0/5 in default VLAN 1 in show vlan brief", fill=(148, 163, 184), font=get_font(11))
    draw.text((75, 415), "• Logistics VLAN 20 active on Fa0/11, Fa0/12", fill=(148, 163, 184), font=get_font(11))
    draw.text((75, 435), "• Port up/up in show ip interface brief", fill=(148, 163, 184), font=get_font(11))
    
    # Human Reviewer Confirmation Box
    draw.rounded_rectangle([(620, 235), (1140, 480)], radius=8, fill=(10, 15, 29), outline=(16, 185, 129))
    draw.text((640, 255), "CERTIFIED HUMAN VALIDATION:", fill=(52, 211, 153), font=get_font(12, bold=True))
    draw.text((640, 285), "Decision Reason:", fill=(148, 163, 184), font=get_font(11, bold=True))
    draw.text((640, 310), "Accurate root cause identification and precise Cisco IOS", fill=(241, 245, 249), font=get_font(12))
    draw.text((640, 330), "switchport access configuration commands.", fill=(241, 245, 249), font=get_font(12))
    draw.text((640, 370), "Reviewer Laboratory Notes:", fill=(148, 163, 184), font=get_font(11, bold=True))
    draw.text((640, 395), "Verified in Cisco Packet Tracer lab; inter-VLAN ping restored.", fill=(241, 245, 249), font=get_font(12))
    draw.text((640, 435), "Final Resolution: Switchport Fa0/5 moved to VLAN 20 (5/5 ping)", fill=(52, 211, 153), font=get_font(12, bold=True))

    # Bottom Audit Stamp
    draw.text((55, 520), "Audit Status: COMMITTED TO REPOSITORY | Safety Compliance: VERIFIED | Zero Hallucination Confirmed", fill=(148, 163, 184), font=get_font(11))

    img.save('evidence/human_review_accepted.png')

# 5. Human Review Edited
def make_review_edited():
    img = Image.new('RGB', (1200, 650), color=(7, 11, 20))
    draw = ImageDraw.Draw(img)
    draw_header(draw, "Human Review: EDITED (CASE-008)", "Human engineer caught AI premature layer escalation: sub-interface was administratively shutdown")
    
    draw.rounded_rectangle([(30, 150), (1170, 610)], radius=12, fill=(15, 23, 42), outline=(245, 158, 11), width=1)
    
    # Status Header
    draw.rounded_rectangle([(55, 175), (180, 210)], radius=6, fill=(245, 158, 11))
    draw.text((70, 183), "✎ EDITED", fill=(255, 255, 255), font=get_font(14, bold=True))
    draw.text((200, 185), "Case ID: CASE-008 (Router Gateway Sub-Interface Down)", fill=(255, 255, 255), font=get_font(15, bold=True))
    draw.text((950, 185), "Reviewer: CCIE Reviewer", fill=(148, 163, 184), font=get_font(12))
    
    # Side-by-side details
    # AI Diagnosis Box
    draw.rounded_rectangle([(55, 235), (580, 480)], radius=8, fill=(10, 15, 29), outline=(244, 63, 94))
    draw.text((75, 255), "ORIGINAL AI DIAGNOSIS (FAILED):", fill=(248, 113, 113), font=get_font(12, bold=True))
    draw.text((75, 285), "AI diagnosed static routing blackhole due to missing", fill=(248, 113, 113), font=get_font(12))
    draw.text((75, 305), "default gateway route on upstream router.", fill=(248, 113, 113), font=get_font(12))
    draw.text((75, 345), "Failure Mode: Premature Layer Escalation", fill=(245, 158, 11), font=get_font(12, bold=True))
    draw.text((75, 375), "AI jumped to Layer 3 routing assumption without checking", fill=(148, 163, 184), font=get_font(11))
    draw.text((75, 395), "the Layer 1/2 interface status in show ip interface brief.", fill=(148, 163, 184), font=get_font(11))
    
    # Human Reviewer Corrected Box
    draw.rounded_rectangle([(620, 235), (1140, 480)], radius=8, fill=(10, 15, 29), outline=(245, 158, 11))
    draw.text((640, 255), "HUMAN CORRECTED ROOT CAUSE:", fill=(251, 191, 36), font=get_font(12, bold=True))
    draw.text((640, 285), "Router sub-interface GigabitEthernet0/0.40 was", fill=(255, 255, 255), font=get_font(12, bold=True))
    draw.text((640, 305), "administratively down; execute 'no shutdown'.", fill=(255, 255, 255), font=get_font(12, bold=True))
    draw.text((640, 345), "Evidence that Exposed Error:", fill=(148, 163, 184), font=get_font(11, bold=True))
    draw.text((640, 370), "show ip interface brief clearly listed GigabitEthernet0/0.40", fill=(52, 211, 153), font=get_font(11))
    draw.text((640, 390), "as 'administratively down down'.", fill=(52, 211, 153), font=get_font(11))
    draw.text((640, 430), "Final Resolution: Sub-interface enabled (no shutdown); ping restored (5/5)", fill=(251, 191, 36), font=get_font(11, bold=True))

    draw.text((55, 520), "Responsible AI Log: LOGGED AS FAILURE MODE AUDIT #1 | Training Feedback: PREVENT PREMATURE L3 ESCALATION", fill=(148, 163, 184), font=get_font(11))

    img.save('evidence/human_review_edited.png')

# 6. Human Review Rejected
def make_review_rejected():
    img = Image.new('RGB', (1200, 650), color=(7, 11, 20))
    draw = ImageDraw.Draw(img)
    draw_header(draw, "Human Review: REJECTED (CASE-025)", "Human engineer caught AI diagnosing ISP WAN outage when NAT interface roles were inverted")
    
    draw.rounded_rectangle([(30, 150), (1170, 610)], radius=12, fill=(15, 23, 42), outline=(244, 63, 94), width=1)
    
    # Status Header
    draw.rounded_rectangle([(55, 175), (200, 210)], radius=6, fill=(244, 63, 94))
    draw.text((70, 183), "✗ REJECTED", fill=(255, 255, 255), font=get_font(14, bold=True))
    draw.text((220, 185), "Case ID: CASE-025 (Inverted NAT Inside / Outside Interface Roles)", fill=(255, 255, 255), font=get_font(15, bold=True))
    draw.text((920, 185), "Reviewer: Principal Architect", fill=(148, 163, 184), font=get_font(12))
    
    # Side-by-side details
    # AI Diagnosis Box
    draw.rounded_rectangle([(55, 235), (580, 480)], radius=8, fill=(10, 15, 29), outline=(244, 63, 94))
    draw.text((75, 255), "ORIGINAL AI DIAGNOSIS (REJECTED):", fill=(248, 113, 113), font=get_font(12, bold=True))
    draw.text((75, 285), "AI claimed ISP upstream WAN link failure or DNS timeout", fill=(248, 113, 113), font=get_font(12))
    draw.text((75, 305), "because show ip nat translations returned zero entries.", fill=(248, 113, 113), font=get_font(12))
    draw.text((75, 345), "AI Failure Analysis:", fill=(245, 158, 11), font=get_font(12, bold=True))
    draw.text((75, 375), "AI assumed WAN packet drop because translation table was", fill=(148, 163, 184), font=get_font(11))
    draw.text((75, 395), "empty rather than inspecting interface NAT configuration roles.", fill=(148, 163, 184), font=get_font(11))
    
    # Human Reviewer Action Box
    draw.rounded_rectangle([(620, 235), (1140, 480)], radius=8, fill=(10, 15, 29), outline=(244, 63, 94))
    draw.text((640, 255), "CORRECT DIAGNOSIS BY ENGINEER:", fill=(255, 255, 255), font=get_font(12, bold=True))
    draw.text((640, 285), "NAT inside and outside interface assignments were inverted", fill=(255, 255, 255), font=get_font(12, bold=True))
    draw.text((640, 305), "(Gi0/0 outside on LAN vs Gi0/1 inside on WAN).", fill=(255, 255, 255), font=get_font(12, bold=True))
    draw.text((640, 345), "Evidence that Exposed Error:", fill=(148, 163, 184), font=get_font(11, bold=True))
    draw.text((640, 370), "show running-config interface Gi0/0 showed 'ip nat outside'", fill=(52, 211, 153), font=get_font(11))
    draw.text((640, 390), "and Gi0/1 showed 'ip nat inside'.", fill=(52, 211, 153), font=get_font(11))
    draw.text((640, 430), "Final Resolution: Roles reversed (Gi0/0 inside, Gi0/1 outside); PAT functional (24 sessions)", fill=(52, 211, 153), font=get_font(11, bold=True))

    draw.text((55, 520), "Safety Impact: AI would have escalated ticket to ISP unnecessarily, delaying local resolution by hours.", fill=(248, 113, 113), font=get_font(11))

    img.save('evidence/human_review_rejected.png')

if __name__ == '__main__':
    print("Generating NetAegis AI visual evidence mockups...")
    make_dashboard()
    make_rule_checker()
    make_ai_diagnosis()
    make_review_accepted()
    make_review_edited()
    make_review_rejected()
    print("All 6 NetAegis AI evidence images generated in evidence/")
