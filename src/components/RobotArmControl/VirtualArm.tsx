import React, { useRef, useEffect, useState } from 'react';
import { Box } from '@chakra-ui/react';

interface VirtualArmProps {
  joints: [number, number, number, number, number, number];
  onJointChange?: (jointIndex: number, angle: number) => void;
  disabled?: boolean;
}

const VirtualArm: React.FC<VirtualArmProps> = ({ joints, onJointChange, disabled = false }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [draggingJoint, setDraggingJoint] = useState<number | null>(null);

  // 링크 길이 (픽셀)
  const LINK_LENGTHS = [80, 96, 80, 40]; // Joint 2, 3, 4, 5 링크
  const BASE_X = 200;
  const BASE_Y = 300;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 베이스 그리기 (1번 서보 - 회전은 표시 안함)
    ctx.fillStyle = '#4A5568';
    ctx.fillRect(BASE_X - 40, BASE_Y, 80, 20);
    ctx.fillStyle = '#2D3748';
    ctx.beginPath();
    ctx.arc(BASE_X, BASE_Y, 15, 0, Math.PI * 2);
    ctx.fill();

    // 2번, 3번, 4번 관절 계산 및 그리기
    let currentX = BASE_X;
    let currentY = BASE_Y;
    let cumulativeAngle = 0;

    const positions: Array<{x: number, y: number}> = [{x: currentX, y: currentY}];

    // 2번~4번 서보 (인덱스 1, 2, 3)
    for (let i = 1; i <= 3; i++) {
      const jointAngle = joints[i];
      // 각도를 라디안으로 변환 (0도 = 오른쪽, 반시계방향)
      // 로봇팔은 기본적으로 아래를 향하므로 90도 오프셋
      const angleInDegrees = cumulativeAngle + (jointAngle - 90);
      const angleInRadians = (angleInDegrees * Math.PI) / 180;

      const linkLength = LINK_LENGTHS[i - 1];
      const nextX = currentX + linkLength * Math.cos(angleInRadians);
      const nextY = currentY + linkLength * Math.sin(angleInRadians);

      // 링크 그리기
      ctx.strokeStyle = disabled ? '#CBD5E0' : '#3182CE';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(currentX, currentY);
      ctx.lineTo(nextX, nextY);
      ctx.stroke();

      positions.push({x: nextX, y: nextY});

      cumulativeAngle = angleInDegrees;
      currentX = nextX;
      currentY = nextY;
    }

    // 그리퍼 (5번, 6번 서보)
    const gripperAngle = joints[4]; // 5번 서보 회전
    const gripperOpen = joints[5];  // 6번 서보 (30=닫힘, 180=열림)
    const gripperSize = 25;
    const gripperGap = ((gripperOpen - 30) / 150) * 20; // 0~20px

    // 그리퍼 베이스
    ctx.fillStyle = disabled ? '#A0AEC0' : '#805AD5';
    ctx.beginPath();
    ctx.arc(currentX, currentY, 12, 0, Math.PI * 2);
    ctx.fill();

    // 그리퍼 손가락
    const gripperAngleRad = ((cumulativeAngle + gripperAngle) * Math.PI) / 180;
    const perpAngle1 = gripperAngleRad + Math.PI / 2;
    const perpAngle2 = gripperAngleRad - Math.PI / 2;

    ctx.lineWidth = 4;
    ctx.strokeStyle = disabled ? '#718096' : '#6B46C1';

    // 왼쪽 손가락
    ctx.beginPath();
    ctx.moveTo(currentX + gripperGap * Math.cos(perpAngle1), currentY + gripperGap * Math.sin(perpAngle1));
    ctx.lineTo(
      currentX + gripperGap * Math.cos(perpAngle1) + gripperSize * Math.cos(gripperAngleRad),
      currentY + gripperGap * Math.sin(perpAngle1) + gripperSize * Math.sin(gripperAngleRad)
    );
    ctx.stroke();

    // 오른쪽 손가락
    ctx.beginPath();
    ctx.moveTo(currentX + gripperGap * Math.cos(perpAngle2), currentY + gripperGap * Math.sin(perpAngle2));
    ctx.lineTo(
      currentX + gripperGap * Math.cos(perpAngle2) + gripperSize * Math.cos(gripperAngleRad),
      currentY + gripperGap * Math.sin(perpAngle2) + gripperSize * Math.sin(gripperAngleRad)
    );
    ctx.stroke();

    // 관절 원 그리기 (드래그 가능한 부분)
    positions.forEach((pos, idx) => {
      if (idx === 0) return; // 베이스는 스킵

      ctx.fillStyle = disabled ? '#E2E8F0' : (draggingJoint === idx ? '#E53E3E' : '#2B6CB0');
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 10, 0, Math.PI * 2);
      ctx.fill();

      // 각도 텍스트
      if (!disabled) {
        ctx.fillStyle = '#1A202C';
        ctx.font = '11px monospace';
        ctx.fillText(`${joints[idx]}°`, pos.x + 15, pos.y - 10);
      }
    });

  }, [joints, draggingJoint, disabled]);

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (disabled) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    // 계산된 관절 위치와 비교하여 드래그 시작
    // (실제 구현에서는 positions를 state로 저장하여 사용)
    // 여기서는 간단히 드래그 감지만 구현

    console.log('Mouse down at', mouseX, mouseY);
    // TODO: 관절 위치 감지 및 드래그 시작
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (disabled || draggingJoint === null) return;

    // TODO: 드래그 중 각도 계산 및 업데이트
  };

  const handleMouseUp = () => {
    setDraggingJoint(null);
  };

  return (
    <Box
      position="relative"
      width="400px"
      height="400px"
      bg="gray.50"
      borderRadius="md"
      border="2px solid"
      borderColor="gray.200"
    >
      <canvas
        ref={canvasRef}
        width={400}
        height={400}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        style={{ cursor: disabled ? 'not-allowed' : 'pointer' }}
      />
    </Box>
  );
};

export default VirtualArm;
