# encoding: UTF-8
# 골조 검증용 정보만 추출 (모델 내보내기 X)
OUT = 'C:/Users/LG/Desktop/창조산업허브/3d-space/work/skp'
SRC = 'C:/Users/LG/Desktop/창조산업허브/2-2. 네안데르 공유폴더/서울창조산업허브_모델링.skp'
require 'fileutils'
FileUtils.mkdir_p(OUT)
$L = []
def wlog(s); $L << s; File.write("#{OUT}/report.txt", $L.join("\n")); end
def m_(v); (v.to_f * 0.0254).round(2); end
def bb(e); b = e.bounds; "x[#{m_(b.min.x)}..#{m_(b.max.x)}] y[#{m_(b.min.y)}..#{m_(b.max.y)}] z[#{m_(b.min.z)}..#{m_(b.max.z)}]"; end

def report(m)
  wlog "MODEL #{m.path}"
  wlog "ALL #{bb(m)}"
  wlog "== TAGS"
  m.layers.each { |l| wlog "tag: #{l.name} visible=#{l.visible?}" }
  wlog "== TOP-LEVEL ENTITIES (group/component)"
  m.entities.each do |e|
    next unless e.is_a?(Sketchup::Group) || e.is_a?(Sketchup::ComponentInstance)
    name = e.respond_to?(:definition) ? "#{e.name} <#{e.definition.name}>" : e.name
    wlog "#{e.typename} '#{name}' tag=#{e.layer.name} #{bb(e)}"
    ents = e.respond_to?(:definition) ? e.definition.entities : e.entities
    ents.each do |c|
      next unless c.is_a?(Sketchup::Group) || c.is_a?(Sketchup::ComponentInstance)
      cn = c.respond_to?(:definition) ? "#{c.name} <#{c.definition.name}>" : c.name
      wlog "   - #{c.typename} '#{cn}' tag=#{c.layer.name} #{bb(c)}"
    end
  end
  wlog "== COMPONENT DEFINITIONS (count)"
  m.definitions.each { |d| wlog "def '#{d.name}' instances=#{d.instances.size} size=#{m_(d.bounds.width)}x#{m_(d.bounds.height)}x#{m_(d.bounds.depth)}" unless d.image? || d.instances.empty? }
  wlog "== SCENES"
  m.pages.each_with_index do |pg, i|
    begin
      m.pages.selected_page = pg
      c = m.active_view.camera
      wlog "scene #{i} '#{pg.name}' eye=#{c.eye.to_a.map { |v| m_(v) }} target=#{c.target.to_a.map { |v| m_(v) }}"
      m.active_view.write_image(filename: "#{OUT}/scene_#{format('%02d', i)}.png", width: 1600, height: 1000, antialias: true)
    rescue => e
      wlog "scene #{i} ERR #{e.message}"
    end
  end
  # 평면 이미지(위에서 내려다본 뷰) — 층별 단면 확인용
  begin
    v = m.active_view
    b = m.bounds
    [[-5.4, 'B1'], [0.0, 'F1']].each do |lv, nm|
      z = (lv + 1.5) / 0.0254
      plane = [Geom::Point3d.new(0, 0, z), Geom::Vector3d.new(0, 0, -1)]
      sp = m.entities.add_section_plane(plane)
      sp.activate
      eye = Geom::Point3d.new(b.center.x, b.center.y, z + 2000)
      v.camera = Sketchup::Camera.new(eye, Geom::Point3d.new(b.center.x, b.center.y, 0), Geom::Vector3d.new(0, 1, 0), false)
      v.zoom_extents
      v.write_image(filename: "#{OUT}/plan_#{nm}.png", width: 2400, height: 1600, antialias: true)
      wlog "plan #{nm} cut at z=#{lv + 1.5}m"
      sp.erase!
    end
  rescue => e
    wlog "plan ERR #{e.message}"
  end
  wlog 'DONE'
end

$tries = 0
$timer = UI.start_timer(5, true) do
  $tries += 1
  begin
    m = Sketchup.active_model
    if m.nil? || m.path.to_s.empty?
      Sketchup.open_file(SRC) if $tries % 3 == 1
      wlog "waiting #{$tries}"
    else
      UI.stop_timer($timer)
      report(m)
    end
  rescue => e
    wlog "ERR #{e.message}"
  end
  UI.stop_timer($timer) if $tries > 120
end
