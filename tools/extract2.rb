# encoding: UTF-8
# B1+1F 골조만 추출 (콘텐츠라이브러리 대조용)
OUT = 'C:/Users/LG/Desktop/창조산업허브/3d-space/work/skp2'
require 'fileutils'
require 'json'
FileUtils.mkdir_p(OUT)
$L = []
def wlog(s); $L << s; File.write("#{OUT}/log.txt", $L.join("\n")); end
IN2M = 0.0254
def m_(v); (v.to_f * IN2M).round(3); end

def walk(ents, tr, out, depth = 0)
  ents.each do |e|
    next unless e.is_a?(Sketchup::Group) || e.is_a?(Sketchup::ComponentInstance)
    t = tr * e.transformation
    out << [e, t]
    d = e.respond_to?(:definition) ? e.definition : e.entities.parent
    walk(d.entities, t, out, depth + 1) if depth < 8
  end
end

def wbounds(e, t)
  d = e.respond_to?(:definition) ? e.definition : e.entities.parent
  b = d.bounds
  pts = (0..7).map { |i| b.corner(i).transform(t) }
  xs = pts.map(&:x); ys = pts.map(&:y); zs = pts.map(&:z)
  [m_(xs.min), m_(xs.max), m_(ys.min), m_(ys.max), m_(zs.min), m_(zs.max)]
end

def run(m)
  wlog "start #{m.path}"
  levels = m.entities.select { |e| e.is_a?(Sketchup::Group) && (e.layer.name =~ /01_B1|02_1F/) }
  # 1) 요소 좌표 (기둥/계단/창호/내부유리/문/승강기/벽체 그룹)
  items = []
  levels.each do |lv|
    arr = []
    walk(lv.entities, lv.transformation, arr)
    arr.each do |e, t|
      tag = e.layer.name
      next unless tag =~ /62_기둥|64_계단|82_층별연결계단|80_외부창호|79_내부유리|66_실내문|78_승강기|72_허가도면창호|51_구조보/
      name = e.respond_to?(:definition) ? "#{e.name}<#{e.definition.name}>" : e.name
      items << { level: lv.layer.name, tag: tag, name: name, bb: wbounds(e, t) }
    end
  end
  File.write("#{OUT}/elements.json", JSON.pretty_generate(items))
  wlog "elements #{items.size}"

  # 2) 가시성: B1/1F 외 숨김, 연결계단 보이기, 가구 숨김
  hide = /03_2F|04_3F|05_RF|10_외부공간|69_실내가구|88_1층_지정영역대지|89_1층씬_영역밖|52_주차장램프|53_램프측벽|74_도로|75_대지/
  m.layers.each { |l| l.visible = !(l.name =~ hide) }
  m.layers.each { |l| l.visible = true if l.name =~ /82_층별연결계단/ }
  wlog 'visibility set'

  # 3) 형상 내보내기
  %w[glb dae].each do |ext|
    begin
      ok = m.export("#{OUT}/b1f1.#{ext}", { triangulated_faces: true, export_edges: false, doublesided_faces: true })
      wlog "export #{ext}: #{ok} #{File.exist?("#{OUT}/b1f1.#{ext}") ? File.size("#{OUT}/b1f1.#{ext}") : 0}"
      break if ok && File.exist?("#{OUT}/b1f1.#{ext}")
    rescue => e
      wlog "export #{ext} ERR #{e.message}"
    end
  end

  # 4) 정사영 평면(단면) 이미지 — 픽셀↔미터 매핑 기록
  v = m.active_view
  meta = []
  [[-4.0, 'B1'], [1.2, 'F1']].each do |zc, nm|
    [[['full', 43.0, 26.0, 100.0]], [['lib', 14.0, 28.0, 36.0]]].each do |(cfg)|
      key, cx, cy, h = cfg
      begin
        z = zc / IN2M
        sp = m.entities.add_section_plane([Geom::Point3d.new(0, 0, z), Geom::Vector3d.new(0, 0, -1)])
        sp.activate
        cam = Sketchup::Camera.new(Geom::Point3d.new(cx / IN2M, cy / IN2M, z + 4000), Geom::Point3d.new(cx / IN2M, cy / IN2M, 0), Geom::Vector3d.new(0, 1, 0), false)
        cam.height = h / IN2M
        v.camera = cam
        w = 2400; hh = 1600
        fn = "#{OUT}/plan_#{nm}_#{key}.png"
        v.write_image(filename: fn, width: w, height: hh, antialias: true)
        meta << { file: File.basename(fn), level: nm, cut_z: zc, center: [cx, cy], ortho_height_m: h, px: [w, hh], note: 'image vertical span = ortho_height_m; +x right, +y up' }
        sp.erase!
        wlog "plan #{nm} #{key}"
      rescue => e
        wlog "plan #{nm} #{key} ERR #{e.message}"
      end
    end
  end
  File.write("#{OUT}/plans.json", JSON.pretty_generate(meta))

  # 5) 계단 주변 투시 2장
  begin
    v.camera = Sketchup::Camera.new(Geom::Point3d.new(20 / IN2M, 10 / IN2M, 3 / IN2M), Geom::Point3d.new(4 / IN2M, 31 / IN2M, -2 / IN2M), Geom::Vector3d.new(0, 0, 1), true, 60)
    v.write_image(filename: "#{OUT}/persp_1F_lib.png", width: 1920, height: 1080, antialias: true)
    v.camera = Sketchup::Camera.new(Geom::Point3d.new(20 / IN2M, 15 / IN2M, -3.8 / IN2M), Geom::Point3d.new(4 / IN2M, 31 / IN2M, -4 / IN2M), Geom::Vector3d.new(0, 0, 1), true, 60)
    m.layers.each { |l| l.visible = false if l.name =~ /02_1F/ }
    v.write_image(filename: "#{OUT}/persp_B1_lib.png", width: 1920, height: 1080, antialias: true)
    wlog 'persp ok'
  rescue => e
    wlog "persp ERR #{e.message}"
  end
  wlog 'DONE'
end

$tries = 0
$timer = UI.start_timer(4, true) do
  $tries += 1
  begin
    m = Sketchup.active_model
    if m && !m.path.to_s.empty?
      UI.stop_timer($timer)
      run(m)
    else
      wlog "waiting #{$tries}"
      Sketchup.open_file('C:/Users/LG/AppData/Local/Temp/claude/9ec29a229894999d/69b7ced4-2bf6-4bb0-a9c9-69dffb6233b4/scratchpad/su/hub.skp') if $tries % 4 == 1
    end
  rescue => e
    wlog "ERR #{e.message}"
  end
  UI.stop_timer($timer) if $tries > 150
end
