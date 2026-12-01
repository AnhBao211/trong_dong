// =====================================================================
//  Tư liệu lịch sử & kịch bản thuyết trình 10 bước – Trống đồng Ngọc Lũ
//  Nhóm thực hiện: Phạm Quang Hoạch, Nguyễn Anh Bảo, Nguyễn Khánh An Bình
// =====================================================================
import * as THREE from 'three';
import { HEIGHT, facePoint, sidePoint } from './drum.js';

export const PROJECT_META = {
  title: 'Trống đồng Ngọc Lũ',
  subtitle: 'Bảo vật Quốc gia · Văn hóa Đông Sơn (thời Văn Lang – Âu Lạc)',
  course: 'Dự án Lịch sử lớp 10',
  members: [
    'Phạm Quang Hoạch',
    'Nguyễn Anh Bảo',
    'Nguyễn Khánh An Bình',
  ],
  specs: [
    { label: 'Niên đại', value: 'Khoảng 2.000 – 2.500 năm trước (TK VII TCN – TK I SCN)' },
    { label: 'Phân loại', value: 'Loại I Heger (H1) – tiêu biểu nhất văn hóa Đông Sơn' },
    { label: 'Kích thước', value: 'Đường kính mặt 79,3 cm · Cao 63 cm · Chân ~80 cm' },
    { label: 'Trọng lượng', value: 'Khoảng 86 kg (hợp kim đồng thau)' },
    { label: 'Phát hiện', value: 'Năm 1893 tại xã Như Trác, Lý Nhân, Hà Nam' },
    { label: 'Lưu giữ', value: 'Bảo tàng Lịch sử Quốc gia (Hà Nội) · Bảo vật Quốc gia (2012)' },
  ],
  sources: [
    { name: 'Bảo tàng Lịch sử Quốc gia – Bảo vật Quốc gia Trống đồng Ngọc Lũ', url: 'https://baotanglichsu.vn' },
    { name: 'Cục Di sản văn hóa (Bộ VH-TT&DL) – Hồ sơ Bảo vật Quốc gia', url: 'https://dsvh.gov.vn' },
    { name: 'Sách giáo khoa Lịch sử lớp 10 – Bài Văn minh Văn Lang – Âu Lạc', url: '' },
  ],
};

const TAU = Math.PI * 2;
// Tìm góc lặp gần nhất với góc mong muốn (cho các vành đối xứng lặp N lần)
function nearestAngle(base, n, desired) {
  let best = base, bestDiff = Infinity;
  const step = TAU / n;
  for (let i = 0; i < n; i++) {
    const a = base + i * step;
    const diff = Math.abs(Math.atan2(Math.sin(a - desired), Math.cos(a - desired)));
    if (diff < bestDiff) { bestDiff = diff; best = a; }
  }
  return best;
}

// Tạo danh sách 10 bước thuyết trình + 8 điểm chú thích 3D trải đều, không đè nhau
export function buildSlides(info) {
  // Camera tổng thể ở (108, 78, 108) nhìn về hướng góc θ ≈ -π/4 (-0.785 rad)
  // Chọn các họa tiết ở nửa mặt trước trống để tất cả chú thích đều rõ ràng & tách bạch
  const baseScene = ((info.face.scene.house ?? 1.75) + (info.face.scene.rice ?? 2.02)) / 2;
  const thScene = nearestAngle(baseScene, 2, -1.25);                  // nhà sàn + giã gạo (trước-trái)
  const thScenePin = thScene - 0.36;                                  // đặt ghim lệch trái nhẹ khỏi tâm sao để không đè nhau ở góc tổng thể
  const thDeer  = nearestAngle(info.face.animals ?? 1.68, 10, -0.22); // cặp hươu (trước-phải)
  const thBird  = nearestAngle(info.face.birds   ?? 1.70, 18, -1.78); // chim Lạc bay (trái)
  const thBoat  = nearestAngle(info.side.boats[0] ?? 0.52, 6, -0.45); // thuyền chiến trên tang (trước-phải)
  const thHand  = nearestAngle(info.handles[0] ?? Math.PI / 4, 4, -Math.PI / 4); // đôi quai bện thừng (chính diện)
  const thBody  = thHand - 0.65;                                      // ô chiến binh thân trống (trái)
  const thFoot  = thHand + 0.72;                                      // chân trống (phải-dưới)

  // Đặt camera ngang theo góc θ
  const orbitCam = (th, dist, y) => new THREE.Vector3(dist * Math.cos(th), y, -dist * Math.sin(th));

  // Đặt camera soi cận cảnh mặt trống sao cho họa tiết (chân hướng vào tâm, đỉnh hướng ra ngoài) hiện THUẬN CHIỀU (đứng thẳng)
  const uprightFaceCam = (th, rTarget, backOffset, heightAbove) => {
    const rCam = rTarget - backOffset;
    return new THREE.Vector3(rCam * Math.cos(th), HEIGHT + heightAbove, -rCam * Math.sin(th));
  };

  return [
    {
      id: 'intro',
      short: 'Tổng quan',
      title: 'Trống đồng Ngọc Lũ – Đỉnh cao văn minh Văn Lang',
      tag: 'Phần 1 / 10 · Mở đầu',
      hotspot: null,
      camPos: new THREE.Vector3(106, 86, 108),
      target: new THREE.Vector3(0, 32, 0),
      autoRotate: true,
      points: [
        'Biểu tượng rực rỡ nhất của nền văn hóa Đông Sơn (thời đại Hùng Vương – Văn Lang).',
        'Hiện vật tiêu biểu loại I Heger, có niên đại khoảng 2.000 – 2.500 năm.',
        'Mô hình 3D dựng theo tỉ lệ hiện vật thật (mặt Ø 79,3 cm, cao 63 cm).',
      ],
      script:
        'Xin kính chào thầy/cô và các bạn! Hôm nay nhóm chúng em gồm Phạm Quang Hoạch, Nguyễn Anh Bảo và Nguyễn Khánh An Bình xin trình bày mô hình 3D Trống đồng Ngọc Lũ – bảo vật tiêu biểu nhất của nền văn minh Văn Lang – Âu Lạc. Trên màn hình là mô hình 3D được nhóm dựng theo đúng tỉ lệ và hệ thống hoa văn của chiếc trống thật đang trưng bày tại Bảo tàng Lịch sử Quốc gia.',
    },
    {
      id: 'history',
      short: 'Lịch sử',
      title: 'Hành trình phát hiện & Bảo vật Quốc gia',
      tag: 'Phần 2 / 10 · Nguồn gốc',
      hotspot: sidePoint(thFoot, 10, info.rAt),
      camPos: orbitCam(thFoot, 138, 42),
      target: new THREE.Vector3(0, 30, 0),
      autoRotate: false,
      points: [
        'Phát hiện năm 1893 khi dân làng đắp đê sông Hồng tại xã Như Trác, Lý Nhân, Hà Nam (sâu ~2 m).',
        'Được đưa về cúng tại đình làng Ngọc Lũ (Bình Lục, Hà Nam) nên mang tên Trống đồng Ngọc Lũ.',
        'Đầu thế kỷ XX đưa về Viện Viễn Đông Bác Cổ, nay lưu giữ tại Bảo tàng Lịch sử Quốc gia.',
        'Được Thủ tướng Chính phủ công nhận là Bảo vật Quốc gia đợt đầu tiên (01/10/2012).',
      ],
      script:
        'Về hoàn cảnh phát hiện: năm 1893, trong lúc đắp đê sông Hồng ở xã Như Trác, huyện Lý Nhân, tỉnh Hà Nam, người dân đã đào thấy chiếc trống ở độ sâu khoảng 2 mét. Sau đó trống được rước về thờ tại đình làng Ngọc Lũ nên có tên gọi là Trống đồng Ngọc Lũ. Ngày 01/10/2012, chiếc trống chính thức được công nhận là Bảo vật Quốc gia của Việt Nam.',
    },
    {
      id: 'structure',
      short: 'Cấu tạo',
      title: 'Hình dáng cân đối & Tỉ lệ chuẩn hiện vật',
      tag: 'Phần 3 / 10 · Hình khối',
      hotspot: sidePoint(thBody, 31, info.rAt),
      camPos: orbitCam(thBody, 134, 34),
      target: new THREE.Vector3(0, 31, 0),
      autoRotate: false,
      points: [
        'Đường kính mặt: 79,3 cm · Đường kính chân: ~80 cm · Chiều cao: 63 cm · Nặng: ~86 kg.',
        'Cấu tạo gồm 3 phần rõ rệt: Tang trống phình tròn, Thân trống hình trụ thẳng, Chân trống choãi hình nón cụt.',
        'Mặt trống hơi chìa ra ngoài mép tang; lòng trống rỗng tạo hộp cộng hưởng âm thanh vang xa.',
      ],
      script:
        'Quan sát góc nhìn ngang, ta thấy trống Ngọc Lũ có dáng vẻ vô cùng cân đối và hài hòa, cao 63 cm, mặt rộng 79,3 cm và nặng khoảng 86 kg. Cấu tạo gồm ba phần rõ rệt: phần tang phình rộng, phần thân thắt hình trụ thẳng và phần chân loe vững chãi. Lòng trống rỗng giúp khuếch đại âm thanh vang xa trong các dịp lễ hội lớn.',
    },
    {
      id: 'star',
      short: 'Sao 14 cánh',
      title: 'Tâm mặt trống – Ngôi sao 14 cánh (Thần Mặt Trời)',
      tag: 'Phần 4 / 10 · Mặt trống',
      hotspot: facePoint(0, 0.1),
      camPos: new THREE.Vector3(0, HEIGHT + 52, 18),
      target: new THREE.Vector3(0, HEIGHT, 0),
      autoRotate: false,
      points: [
        'Chính giữa là khối u tròn (núm đánh trống) với ngôi sao nổi 14 cánh sắc nét.',
        'Xen kẽ giữa các cánh sao là họa tiết hình lông công (tam giác lồng có mắt tròn).',
        'Biểu trưng cho Mặt Trời – nguồn sáng, hơi ấm và sự sống của cư dân nông nghiệp lúa nước.',
      ],
      script:
        'Bây giờ mời thầy/cô và các bạn cùng nhìn thẳng xuống mặt trống. Ở chính giữa tâm là ngôi sao nổi 14 cánh bao quanh núm tròn – biểu tượng của Thần Mặt Trời. Giữa các cánh sao được lấp đầy bằng họa tiết lông công tinh tế. Với cư dân nông nghiệp lúa nước Văn Lang, ánh nắng Mặt Trời quyết định mùa màng, vì thế Mặt Trời luôn được đặt ở vị trí trang trọng nhất.',
    },
    {
      id: 'scene',
      short: 'Sinh hoạt',
      title: 'Vành sinh hoạt cộng đồng – Nhà sàn, Giã gạo, Lễ hội',
      tag: 'Phần 5 / 10 · Mặt trống',
      hotspot: facePoint(thScenePin, 14.8),
      camPos: uprightFaceCam(thScene, 14.8, 17, 42),
      target: facePoint(thScene, 14.8),
      autoRotate: false,
      points: [
        'Vành hoa văn trung tâm khắc họa sinh động bức tranh đời sống người Việt cổ.',
        'Gồm 2 ngôi nhà sàn mái cong hình thuyền, 2 nhà mái vòm, cảnh đôi nam nữ giã gạo chày đôi.',
        'Cảnh đánh dàn 4 trống đồng trên sàn gỗ và đoàn người hóa trang lông chim thổi khèn, múa rìu.',
      ],
      script:
        'Bao quanh ngôi sao là 16 vành hoa văn đồng tâm, trong đó nổi bật nhất là vành sinh hoạt cộng đồng. Ta có thể thấy rõ ngôi nhà sàn mái cong hình thuyền với cầu thang gỗ, bên cạnh là cảnh hai người đang giã gạo chày đôi, cảnh đánh trống đồng trên sàn và đoàn người đội mũ lông chim nhảy múa, thổi khèn, cầm giáo và rìu chiến. Toàn bộ khung cảnh diễn tả một lễ hội cầu mùa rộn ràng của người Lạc Việt.',
    },
    {
      id: 'deer',
      short: 'Hươu & Chim',
      title: 'Vành Hươu & Chim – Sự hòa hợp với thiên nhiên',
      tag: 'Phần 6 / 10 · Mặt trống',
      hotspot: facePoint(thDeer, 22.8),
      camPos: uprightFaceCam(thDeer, 22.8, 17, 40),
      target: facePoint(thDeer, 22.8),
      autoRotate: false,
      points: [
        'Từng cặp hươu đực (có gạc) và hươu cái đi nối đuôi nhau, xen kẽ là những con chim mỏ ngắn đang bay.',
        'Tất cả đều chuyển động theo chiều ngược chiều kim đồng hồ.',
        'Thể hiện thiên nhiên trù phú vùng châu thổ sông Hồng và ước vọng vạn vật sinh sôi.',
      ],
      script:
        'Tiến ra vòng ngoài hơn là vành hoa văn hươu và chim. Những cặp hươu đực có sừng nhánh và hươu cái nối đuôi nhau đi đều đặn, xen giữa là các cánh chim bay. Điểm rất đặc biệt của trống đồng Đông Sơn là hầu hết người và vật trên mặt trống đều chuyển động ngược chiều kim đồng hồ, gợi cảm giác vòng tuần hoàn của tự nhiên và thời gian.',
    },
    {
      id: 'chimlac',
      short: 'Chim Lạc',
      title: 'Vành Chim Lạc – Biểu tượng văn hóa Việt cổ',
      tag: 'Phần 7 / 10 · Mặt trống',
      hotspot: facePoint(thBird, 30.8),
      camPos: uprightFaceCam(thBird, 30.8, 18, 42),
      target: facePoint(thBird, 30.8),
      autoRotate: false,
      points: [
        'Vành rộng và nổi bật với 18 con chim Lạc sải cánh bay xen kẽ chim đứng mỏ dài.',
        'Đặc điểm: mỏ dài, mào dài bay về phía sau, cánh xoè rộng, đuôi dài thanh thoát.',
        'Chim Lạc gắn với vật tổ và khát vọng vươn cao, tự do của cư dân Lạc Việt.',
      ],
      script:
        'Vành hoa văn rộng và dễ nhận diện nhất trên mặt trống chính là vành Chim Lạc. Có tới 18 con chim Lạc mỏ dài, mào dài, cánh sải rộng bay lượn ngược chiều kim đồng hồ, xen kẽ với những con chim đứng. Hình tượng chim Lạc đã trở thành biểu tượng thiêng liêng của tổ tiên người Việt, thể hiện tinh thần vươn lên và gắn bó mật thiết với bầu trời, sông nước.',
    },
    {
      id: 'boats',
      short: 'Thuyền chiến',
      title: 'Tang trống – 6 Thuyền chiến Đông Sơn',
      tag: 'Phần 8 / 10 · Tang trống',
      hotspot: sidePoint(thBoat, 53.5, info.rAt),
      camPos: orbitCam(thBoat, 96, 56),
      target: sidePoint(thBoat, 53.0, info.rAt),
      autoRotate: false,
      points: [
        'Tang trống phình tròn, khắc nổi 6 chiếc thuyền lớn nối đuôi nhau chạy quanh trống.',
        'Thuyền thân cong, mũi tạo hình đầu chim, đuôi uốn cong xoè lông; dưới và giữa thuyền có chim và cá.',
        'Trên thuyền là các chiến binh đội mũ lông chim cầm giáo, rìu, cung tên, người lái chèo và sàn đặt trống đồng.',
      ],
      script:
        'Di chuyển xuống phần tang trống phình tròn, chúng ta thấy 6 chiếc thuyền lớn nối đuôi nhau. Mũi thuyền uốn cong tạo hình đầu chim, trên thuyền có người cầm lái, chiến binh cầm rìu, giáo, giương cung và ở giữa có đặt cả một chiếc trống đồng để thúc quân hoặc hành lễ. Chi tiết này chứng minh người Văn Lang đã làm chủ sông nước, có đội thuyền lớn và tổ chức xã hội chặt chẽ.',
    },
    {
      id: 'body_handles',
      short: 'Thân & Quai',
      title: 'Thân trống & 4 Đôi quai bện thừng – Đỉnh cao kỹ thuật đúc đồng',
      tag: 'Phần 9 / 10 · Thân & Quai',
      hotspot: sidePoint(thHand, 40.5, info.rAt),
      camPos: orbitCam(thHand + 0.24, 92, 39),
      target: sidePoint(thHand, 38.0, info.rAt),
      autoRotate: false,
      points: [
        'Thân trống chia ô chữ nhật thẳng đứng, mỗi ô khắc chiến binh hóa trang lông chim cầm rìu, khiên.',
        '4 đôi quai kép (8 quai) gắn cân xứng nối giữa tang và thân trống, dùng để luồn dây khiêng hoặc treo trống.',
        'Bề mặt quai đúc nổi hoa văn bện thừng / bông lúa cực kỳ sắc nét – minh chứng trình độ luyện kim thượng thừa.',
      ],
      script:
        'Xuống phần thân trống là các ô chữ nhật đứng khắc hình chiến binh đội mũ lông chim cầm khiên và rìu chiến. Gắn cân đối quanh eo trống là 4 đôi quai kép trang trí hoa văn bện thừng rất tinh xảo. Để đúc liền khối một chiếc trống nặng 86 kg, thành mỏng đều mà hoa văn nổi sắc nét thế này, người Đông Sơn đã đạt tới đỉnh cao kỹ thuật đúc đồng khuôn nhiều mang cách đây hơn hai nghìn năm.',
    },
    {
      id: 'summary',
      short: 'Ý nghĩa',
      title: 'Ý nghĩa lịch sử – "Bách khoa thư bằng đồng" của người Việt cổ',
      tag: 'Phần 10 / 10 · Kết luận',
      hotspot: null,
      camPos: new THREE.Vector3(-98, 72, 102),
      target: new THREE.Vector3(0, 32, 0),
      autoRotate: true,
      points: [
        'Nhạc khí thiêng trong lễ hội cầu mùa, tế lễ và hiệu lệnh tập hợp cộng đồng, chiến đấu.',
        'Biểu tượng quyền lực, uy tín của các thủ lĩnh, Lạc tướng thời Hùng Vương.',
        'Kho tư liệu lịch sử vô giá bằng đồng phản ánh toàn diện đời sống vật chất, tinh thần và kỹ thuật thời Văn Lang.',
      ],
      script:
        'Tổng kết lại, Trống đồng Ngọc Lũ không chỉ là một nhạc khí dùng trong lễ hội hay hiệu lệnh chiến đấu, mà còn là biểu tượng quyền lực của thủ lĩnh và là một "cuốn bách khoa thư bằng đồng" ghi lại trọn vẹn đời sống, tín ngưỡng và tài hoa của tổ tiên thời dựng nước Văn Lang. Phần trình bày của nhóm chúng em đến đây là kết thúc. Em xin cảm ơn thầy/cô và các bạn đã lắng nghe!',
    },
  ];
}
